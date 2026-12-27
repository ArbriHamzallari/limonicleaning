import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const KEY = "limoni.matja";
let store: Map<string, string>;
let blocked: boolean;
let full: boolean;
let target: EventTarget;

const load = () => import("@/lib/consent");
const storageEvent = (key: string | null) => Object.assign(new Event("storage"), { key });

beforeEach(() => {
  vi.resetModules();
  store = new Map();
  blocked = false;
  full = false;
  target = new EventTarget();
  vi.stubGlobal("window", target);
  const guard = () => {
    if (blocked) throw new Error("SecurityError");
  };
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => (guard(), store.get(key) ?? null),
    setItem: (key: string, value: string) => {
      guard();
      if (full) throw new Error("QuotaExceededError");
      store.set(key, value);
    },
    removeItem: (key: string) => (guard(), void store.delete(key)),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("measurement consent", () => {
  it("is unanswered at first and keeps either answer", async () => {
    const { readConsent, saveConsent } = await load();
    expect(readConsent()).toBeNull();
    saveConsent("jo");
    expect(readConsent()).toBe("jo");
    saveConsent("po");
    expect(readConsent()).toBe("po");
    expect(store.get(KEY)).toBe("po");
  });

  it("treats a value it does not know as no answer", async () => {
    store.set(KEY, "true");
    expect((await load()).readConsent()).toBeNull();
  });

  it("holds the answer for the open page when storage is blocked", async () => {
    blocked = true;
    const { readConsent, saveConsent } = await load();
    expect(readConsent()).toBeNull();
    saveConsent("jo");
    expect(readConsent()).toBe("jo");
  });

  it("does not leave an older yes behind when a no cannot be stored", async () => {
    store.set(KEY, "po");
    full = true;
    const { readConsent, saveConsent } = await load();
    saveConsent("jo");
    expect(readConsent()).toBe("jo");
    expect(store.has(KEY)).toBe(false);
  });

  it("follows a newer answer from another tab after one that could not be stored here", async () => {
    full = true;
    const { readConsent, saveConsent } = await load();
    saveConsent("po");
    expect(readConsent()).toBe("po");
    store.set(KEY, "jo");
    expect(readConsent()).toBe("jo");
  });

  it("asks listeners to look again when the Back button brings a frozen page back", async () => {
    const { onConsentChange } = await load();
    const heard = vi.fn();
    const stop = onConsentChange(heard);
    target.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: false }));
    expect(heard).not.toHaveBeenCalled();
    target.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
    expect(heard).toHaveBeenCalledTimes(1);
    stop();
  });

  it("tells listeners about an answer given here or in another tab", async () => {
    const { onConsentChange, readConsent, saveConsent } = await load();
    const heard = vi.fn();
    const stop = onConsentChange(heard);
    saveConsent("po");
    expect(heard).toHaveBeenCalledTimes(1);
    store.set(KEY, "jo");
    target.dispatchEvent(storageEvent(KEY));
    expect(heard).toHaveBeenCalledTimes(2);
    expect(readConsent()).toBe("jo");
    target.dispatchEvent(storageEvent("something-else"));
    expect(heard).toHaveBeenCalledTimes(2);
    stop();
    saveConsent("po");
    expect(heard).toHaveBeenCalledTimes(2);
  });
});
