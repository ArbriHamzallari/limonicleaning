import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ConsentBar } from "@/components/ConsentBar";
import { consentBarSelector, scrollMeter, shouldOffer, type PopupState } from "@/lib/popup-rules";
import { popupMemory, rememberDone, rememberLater, rememberSeen } from "@/lib/popup-memory";

const start = 1_800_000_000_000;
const seconds = (n: number) => start + n * 1000;
const days = (n: number) => n * 24 * 60 * 60 * 1000;

const reading: PopupState = {
  pathname: "/",
  arrivedAt: start,
  scrolled: 0,
  leftThroughTop: false,
  typing: false,
  consentOpen: false,
  dialogOpen: false,
  memory: { seenThisVisit: false, laterAt: null, done: false },
};
/** A state that opens the pop-up, for the rows that must stop it. */
const ready: PopupState = { ...reading, scrolled: 0.6 };
const remembering = (memory: Partial<NonNullable<PopupState["memory"]>>): PopupState => ({
  ...ready,
  memory: { seenThisVisit: false, laterAt: null, done: false, ...memory },
});

describe("opens", () => {
  it("after 35 seconds and at least 25% scroll", () => {
    expect(shouldOffer({ ...reading, scrolled: 0.25 }, seconds(35))).toBe(true);
    expect(shouldOffer({ ...reading, scrolled: 0.25 }, seconds(34))).toBe(false);
    expect(shouldOffer({ ...reading, scrolled: 0.24 }, seconds(600))).toBe(false);
  });

  it("at 50% scroll, without waiting", () => {
    expect(shouldOffer({ ...reading, scrolled: 0.5 }, seconds(3))).toBe(true);
    expect(shouldOffer({ ...reading, scrolled: 0.49 }, seconds(3))).toBe(false);
  });

  it("when the pointer leaves through the top, after 15 seconds", () => {
    expect(shouldOffer({ ...reading, leftThroughTop: true }, seconds(15))).toBe(true);
    expect(shouldOffer({ ...reading, leftThroughTop: true }, seconds(14))).toBe(false);
  });
});

describe("never opens", () => {
  it("on arrival", () => {
    expect(shouldOffer(reading, start)).toBe(false);
    expect(shouldOffer({ ...reading, leftThroughTop: true }, start)).toBe(false);
  });

  it.each(["/oferta", "/kerko-oferte", "/privatesia", "/kushtet"])("on %s", (pathname) => {
    expect(shouldOffer({ ...ready, pathname }, seconds(60))).toBe(false);
  });

  it.each(["/admin", "/admin/lista", "/kerkesa/abc", "/flete-pune/abc", "/cregjistrohu/abc"])(
    "on the private path %s",
    (pathname) => expect(shouldOffer({ ...ready, pathname }, seconds(60))).toBe(false),
  );

  it("while a form field has focus", () => {
    expect(shouldOffer({ ...ready, typing: true }, seconds(60))).toBe(false);
  });

  it("while the consent bar is open", () => {
    expect(shouldOffer({ ...ready, consentOpen: true }, seconds(60))).toBe(false);
  });

  it("on top of another dialog, such as the phone menu", () => {
    expect(shouldOffer({ ...ready, dialogOpen: true }, seconds(60))).toBe(false);
  });
});

describe("how often", () => {
  it("once per visit", () => {
    expect(shouldOffer(remembering({}), seconds(60))).toBe(true);
    expect(shouldOffer(remembering({ seenThisVisit: true }), seconds(60))).toBe(false);
  });

  it("21 days after \"Jo tani\"", () => {
    const state = remembering({ laterAt: start });
    expect(shouldOffer(state, start + days(21) - 1)).toBe(false);
    expect(shouldOffer(state, start + days(21))).toBe(true);
  });

  it("never again after a sign-up or a request", () => {
    expect(shouldOffer(remembering({ done: true }), start + days(4000))).toBe(false);
  });

  it("not at all when the browser cannot remember", () => {
    expect(shouldOffer({ ...ready, memory: null }, seconds(60))).toBe(false);
  });
});

function fakeStorage() {
  const kept = new Map<string, string>();
  return {
    kept,
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  };
}
const blocked = {
  getItem: () => { throw new Error("blocked"); },
  setItem: () => { throw new Error("blocked"); },
  removeItem: () => { throw new Error("blocked"); },
};
const readOnly = { ...blocked, getItem: () => null };

describe("what the browser remembers", () => {
  afterEach(() => vi.unstubAllGlobals());

  function browser(session: object = fakeStorage(), local: object = fakeStorage()) {
    vi.stubGlobal("sessionStorage", session);
    vi.stubGlobal("localStorage", local);
  }

  it("starts empty and leaves nothing behind when it only looks", () => {
    const session = fakeStorage();
    const local = fakeStorage();
    browser(session, local);
    expect(popupMemory()).toEqual({ seenThisVisit: false, laterAt: null, done: false });
    expect(session.kept.size + local.kept.size).toBe(0);
  });

  it("keeps the visit in the tab, and \"Jo tani\" in the browser", () => {
    const local = fakeStorage();
    browser(fakeStorage(), local);
    expect(rememberSeen()).toBe(true);
    rememberLater(start);
    expect(popupMemory()).toEqual({ seenThisVisit: true, laterAt: start, done: false });
    browser(fakeStorage(), local);
    expect(popupMemory()).toEqual({ seenThisVisit: false, laterAt: start, done: false });
  });

  it("never lets \"Jo tani\" undo a sign-up or a request", () => {
    browser();
    rememberDone();
    rememberLater(start);
    expect(popupMemory()?.done).toBe(true);
  });

  it.each([
    ["the tab's storage is blocked", blocked, undefined],
    ["the browser's storage is blocked", undefined, blocked],
    ["the tab's storage cannot be written", readOnly, undefined],
    ["the browser's storage cannot be written", undefined, readOnly],
  ])("has no memory when %s, and nothing throws", (_, session, local) => {
    browser(session, local);
    expect(popupMemory()).toBeNull();
    expect(() => {
      rememberSeen();
      rememberLater(start);
      rememberDone();
    }).not.toThrow();
  });

  it("has no memory when a kept value makes no sense", () => {
    const local = fakeStorage();
    browser(fakeStorage(), local);
    rememberLater(start);
    for (const key of local.kept.keys()) local.kept.set(key, "x");
    expect(popupMemory()).toBeNull();
  });
});

describe("how far the person scrolled", () => {
  it("counts a move by hand from the top", () => {
    const meter = scrollMeter(0);
    meter.hand(0);
    meter.scroll(500, 1000);
    meter.scroll(200, 1000);
    expect(meter.share()).toBe(0.5);
  });

  it("does not count a #link or a restored position, also after a small move by hand", () => {
    const meter = scrollMeter(0);
    meter.scroll(600, 1000);
    expect(meter.share()).toBe(0);
    meter.hand(600);
    meter.scroll(640, 1000);
    expect(meter.share()).toBeCloseTo(0.04);
  });

  it("starts again after a #link on the same page, and keeps what was moved before", () => {
    const meter = scrollMeter(0);
    meter.hand(0);
    meter.scroll(100, 1000);
    meter.jump();
    meter.scroll(900, 1000);
    expect(meter.share()).toBeCloseTo(0.1);
    meter.hand(900);
    meter.scroll(600, 1000);
    expect(meter.share()).toBeCloseTo(0.3);
  });

  it("is zero on a page that does not scroll", () => {
    const meter = scrollMeter(0);
    meter.hand(0);
    meter.scroll(20, 0);
    expect(meter.share()).toBe(0);
  });
});

describe("what the pop-up is connected to", () => {
  it("the consent bar carries the mark the rule looks for", () => {
    const html = renderToStaticMarkup(createElement(ConsentBar, { onAccept: () => {}, onReject: () => {} }));
    expect(html).toContain(consentBarSelector.slice(1, -1));
  });

  it("the layout renders it above the header", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout.indexOf("<ListPopup />")).toBeGreaterThan(0);
    expect(layout.indexOf("<ListPopup />")).toBeLessThan(layout.indexOf("<Header />"));
  });
});
