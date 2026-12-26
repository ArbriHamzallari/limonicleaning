// What the browser keeps so that the pop-up does not come back too often: that it was shown (this
// tab only), when "Jo tani" was chosen, and that the person signed up or sent a request. No email,
// name or phone. The privacy page describes these notes; update it when they change.
import type { PopupMemory } from "./popup-rules";

const SEEN = "limoni.lista.pare";
const LATER = "limoni.lista.jotani";
const DONE = "limoni.lista.mbyllur";
const PROBE = "limoni.lista.prove";

function write(storage: () => Storage, key: string, value: string): boolean {
  try {
    storage().setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Reading the global itself throws in some in-app browsers, so it only happens inside a `try`. */
const tab = () => sessionStorage;
const browser = () => localStorage;

/** `null` when either storage cannot be read and written, or holds something unreadable. */
export function popupMemory(): PopupMemory | null {
  try {
    for (const storage of [tab(), browser()]) {
      storage.setItem(PROBE, "1");
      storage.removeItem(PROBE);
    }
    const later = browser().getItem(LATER);
    const laterAt = later === null ? null : Number(later);
    if (Number.isNaN(laterAt)) return null;
    return {
      seenThisVisit: tab().getItem(SEEN) !== null,
      laterAt,
      done: browser().getItem(DONE) !== null,
    };
  } catch {
    return null;
  }
}

/** Returns whether it was kept: the pop-up opens by itself only when it was. */
export const rememberSeen = () => write(tab, SEEN, "1");

export const rememberLater = (now: number) => write(browser, LATER, String(now));

/** After a sign-up or a request the pop-up never opens by itself again. */
export const rememberDone = () => write(browser, DONE, "1");
