import { beforeEach, describe, expect, it } from "vitest";
import { currentAttribution } from "@/lib/attribution";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as { sessionStorage?: unknown }).sessionStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  };
});

describe("first-touch campaign attribution", () => {
  it("keeps the landing UTM when the form is submitted on another page", () => {
    expect(currentAttribution("?utm_source=facebook&utm_campaign=themel-nov")).toEqual({
      utm_source: "facebook",
      utm_campaign: "themel-nov",
    });
    expect(currentAttribution("")).toEqual({ utm_source: "facebook", utm_campaign: "themel-nov" });
    expect(currentAttribution("?utm_source=google")).toMatchObject({ utm_source: "facebook" });
  });

  it("keeps the ad name and the Meta click id as well", () => {
    const fbclid = "IwAR2" + "x_-9".repeat(40);
    const all = { utm_source: "meta", utm_campaign: "themel-jan", utm_content: "uji-i-zi_v2", fbclid };
    expect(currentAttribution(`?${new URLSearchParams(all)}`)).toEqual(all);
    expect(currentAttribution("")).toEqual(all);
  });

  it("drops an ad name or click id with anything else in it, or one that is too long", () => {
    expect(currentAttribution("?utm_content=ana%40mail.com&fbclid=a.b")).toEqual({});
    expect(currentAttribution(`?utm_content=${"a".repeat(61)}&fbclid=${"a".repeat(256)}`)).toEqual({});
    expect(currentAttribution("?utm_content=0690000000&fbclid=0690000000")).toEqual({});
    expect(currentAttribution(`?fbclid=${"a".repeat(255)}`)).toEqual({ fbclid: "a".repeat(255) });
  });

  it("a bare click id does not hide the campaign that comes after it", () => {
    currentAttribution("?fbclid=organic1");
    expect(currentAttribution("?utm_source=meta&fbclid=ad1")).toEqual({ utm_source: "meta", fbclid: "ad1" });
    expect(currentAttribution("?utm_source=google")).toEqual({ utm_source: "meta", fbclid: "ad1" });
  });

  it("a click id that happens to contain a tag's name is still only a click id", () => {
    currentAttribution("?fbclid=xutm_y");
    expect(currentAttribution("?utm_source=meta")).toEqual({ utm_source: "meta" });
  });

  it("replaces a stored value that is not readable", () => {
    store.set("limoni.utm", "{broken");
    expect(currentAttribution("?utm_source=meta")).toEqual({ utm_source: "meta" });
    expect(currentAttribution("")).toEqual({ utm_source: "meta" });
  });

  it("cleans a stored value again before it is sent", () => {
    store.set("limoni.utm", JSON.stringify({ utm_content: "Ana Hoxha", fbclid: 7 }));
    expect(currentAttribution("")).toEqual({});
  });

  it("stores only campaign parameters", () => {
    currentAttribution("?utm_source=ig&name=Ana&phone=0690000000");
    expect([...store.values()].join("")).not.toMatch(/Ana|069/);
  });

  it("drops values that aren't plain campaign tags (spaces, emails, phone numbers)", () => {
    expect(currentAttribution("?utm_source=ana%40mail.com&utm_campaign=0690000000")).toEqual({});
    store.clear();
    expect(currentAttribution("?utm_source=Ana%20Hoxha")).toEqual({});
  });

  it("still works when storage is blocked", () => {
    (globalThis as { sessionStorage?: unknown }).sessionStorage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(currentAttribution("?utm_source=whatsapp")).toEqual({ utm_source: "whatsapp" });
  });
});
