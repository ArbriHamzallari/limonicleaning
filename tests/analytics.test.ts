import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Google and Meta are never contacted: `document` only records which scripts would load.
const GA = "G-TEST";
const PIXEL = "111";
let scripts: string[];
let cookies: string[];
let answer: string | null;
let historyEvents: string[];
let win: { location: { pathname: string; hostname: string; reload: () => void }; dataLayer?: ArrayLike<unknown>[]; fbq?: { queue: unknown[][]; disablePushState: boolean; callMethod?: (...args: unknown[]) => void } } & Record<string, unknown>;

async function open(pathname = "/", ids: { ga?: string; pixel?: string } = { ga: GA, pixel: PIXEL }) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", ids.ga ?? "");
  vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", ids.pixel ?? "");
  win.location.pathname = pathname;
  return import("@/lib/analytics");
}
const google = (command: string) => (win.dataLayer ?? []).map((a) => Array.from(a)).filter(([name]) => name === command);
const events = () => google("event").map(([, name, params]) => (params ? [name, params] : [name]));
const pixel = () => (win.fbq?.queue ?? []).filter(([how]) => how === "track" || how === "trackCustom");

beforeEach(() => {
  scripts = [];
  cookies = [];
  answer = "po";
  historyEvents = [];
  win = Object.assign(new EventTarget(), {
    location: { pathname: "/", hostname: "www.example.al", reload: () => void historyEvents.push("reload") },
  }) as unknown as typeof win;
  vi.stubGlobal("window", win);
  vi.stubGlobal("localStorage", { getItem: () => answer });
  vi.stubGlobal("document", {
    createElement: () => ({}),
    head: {
      appendChild: (s: { src: string }) => {
        const host = new URL(s.src).hostname;
        scripts.push(host);
        // Like the real scripts, each one listens to the history from the moment it arrives.
        (win as unknown as EventTarget).addEventListener("popstate", () => historyEvents.push(host));
      },
    },
    get cookie() {
      return "_ga=1; _ga_TEST=2; _fbp=3; limoni=4";
    },
    set cookie(value: string) {
      cookies.push(value);
    },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("measurement", () => {
  it.each([null, "jo"])("loads and sends nothing while the answer is %s", async (value) => {
    answer = value;
    const a = await open();
    a.measurePage("/");
    expect(a.trackEvent("offer_start")).toBe(false);
    a.trackRequest("r1", { placement: "oferta" }, true);
    a.trackListSignup("popup");
    expect(scripts).toEqual([]);
    expect(win.dataLayer).toBeUndefined();
    expect(win.fbq).toBeUndefined();
  });

  it("loads each script once after the answer is yes", async () => {
    const a = await open();
    a.measurePage("/");
    a.measurePage("/");
    a.measurePage("/faq");
    expect(scripts).toEqual(["www.googletagmanager.com", "connect.facebook.net"]);
    expect(pixel()).toEqual([["track", "PageView"], ["track", "PageView"]]);
  });

  it("loads only what has an id", async () => {
    const none = await open("/", {});
    expect(none.measurementConfigured).toBe(false);
    none.measurePage("/");
    none.trackRequest("r1", {}, true);
    expect(scripts).toEqual([]);
    (await open("/", { ga: GA })).measurePage("/");
    expect(scripts).toEqual(["www.googletagmanager.com"]);
    expect(win.fbq).toBeUndefined();
  });

  it("switches the pixel's automatic events and history tracking off and gives it no customer data", async () => {
    (await open()).measurePage("/");
    expect(win.fbq!.disablePushState).toBe(true);
    expect(win.fbq!.queue.slice(0, 2)).toEqual([["set", "autoConfig", false, PIXEL], ["init", PIXEL]]);
  });

  it.each(["/kerkesa/abc", "/flete-pune/abc", "/cregjistrohu", "/admin/burimet"])("does nothing on %s", async (path) => {
    const a = await open(path);
    a.measurePage(path);
    a.trackEvent("offer_start");
    // A click from there to a public page stays in the same document.
    win.location.pathname = "/";
    a.measurePage("/");
    a.trackRequest("r1", {}, true);
    expect(scripts).toEqual([]);
    expect(win.dataLayer).toBeUndefined();
  });

  it("goes quiet when a public document shows a private path", async () => {
    const a = await open();
    a.measurePage("/");
    win.location.pathname = "/kerkesa/abc";
    a.measurePage("/kerkesa/abc");
    a.trackEvent("offer_start");
    a.trackListSignup("popup");
    expect(events()).toEqual([]);
    expect(pixel()).toHaveLength(1);
  });

  it.each(["/kerkesa/abc", "/flete-pune/abc", "/cregjistrohu/abc", "/admin"])(
    "stops both scripts and reloads before they see the Back button open %s",
    async (path) => {
      const a = await open();
      a.measurePage("/");
      const back = () => (win as unknown as EventTarget).dispatchEvent(new Event("popstate"));
      win.location.pathname = "/faq";
      back();
      expect(historyEvents).toEqual(["www.googletagmanager.com", "connect.facebook.net"]);
      historyEvents = [];
      win.location.pathname = path;
      back();
      expect(historyEvents).toEqual(["reload"]);
      expect(win[`ga-disable-${GA}`]).toBe(true);
      expect(win.fbq!.queue.at(-1)).toEqual(["consent", "revoke"]);
    },
  );

  it("keeps an event sent before the page itself was measured", async () => {
    const a = await open();
    a.trackEvent("service_view", { service: "zyra" });
    a.measurePage("/");
    expect(events()).toEqual([["service_view", { service: "zyra" }]]);
    expect(google("config")).toHaveLength(1);
  });

  it("counts a saved request once, as Lead only when it is qualified, and never sends its id", async () => {
    const a = await open();
    a.measurePage("/oferta");
    a.trackRequest("request-1", { placement: "oferta" }, true);
    a.trackRequest("request-1", { placement: "oferta" }, true);
    a.trackRequest("request-2", { placement: "oferta" }, false);
    expect(pixel().slice(1)).toEqual([["track", "Lead"], ["trackCustom", "OfferRequestOther"]]);
    expect(events()).toEqual([["lead_submitted", { placement: "oferta" }], ["lead_submitted", { placement: "oferta" }]]);
    expect(JSON.stringify([win.dataLayer, win.fbq!.queue])).not.toContain("request-");
  });

  it("counts a list sign-up once", async () => {
    const a = await open();
    a.measurePage("/");
    a.trackListSignup("popup");
    a.trackListSignup("popup");
    expect(events()).toEqual([["list_signup", { placement: "popup" }]]);
    expect(pixel().slice(1)).toEqual([["track", "CompleteRegistration"]]);
  });

  it("stops and removes its own cookies after a no, and starts again after a new yes", async () => {
    const a = await open();
    a.measurePage("/");
    answer = "jo";
    a.stopMeasurement();
    expect(win[`ga-disable-${GA}`]).toBe(true);
    // fbevents.js never arrived here: what waited for it is dropped, not sent when it does.
    expect(win.fbq!.queue).toEqual([["consent", "revoke"]]);
    expect(new Set(cookies.map((c) => c.split("=")[0]))).toEqual(new Set(["_ga", "_ga_TEST", "_fbp"]));
    expect(cookies.some((c) => c.includes("domain=example.al"))).toBe(true);
    a.trackEvent("offer_start");
    expect(events()).toEqual([]);
    answer = "po";
    a.measurePage("/");
    expect(win[`ga-disable-${GA}`]).toBe(false);
    expect(win.fbq!.queue.slice(1)).toEqual([
      ["consent", "grant"],
      ["set", "autoConfig", false, PIXEL],
      ["init", PIXEL],
      ["track", "PageView"],
    ]);
    expect(scripts).toHaveLength(2);
  });

  it.each(["jo", null] as const)("stops when the answer turns from po to %s", async (next) => {
    const a = await open();
    a.applyConsent(undefined, "/");
    expect(scripts).toEqual([]);
    a.applyConsent("po", "/");
    expect(win[`ga-disable-${GA}`]).toBe(false);
    answer = next;
    a.applyConsent(next, "/faq");
    expect(win[`ga-disable-${GA}`]).toBe(true);
    expect(win.fbq!.queue).toEqual([["consent", "revoke"]]);
  });

  it("does not start the pixel twice when it was already running", async () => {
    const a = await open();
    a.measurePage("/");
    const sent: unknown[][] = [];
    win.fbq!.callMethod = (...args) => void sent.push(args);
    answer = "jo";
    a.stopMeasurement();
    a.trackListSignup("popup");
    answer = "po";
    a.measurePage("/");
    expect(sent).toEqual([
      ["consent", "revoke"],
      ["consent", "grant"],
    ]);
  });
});
