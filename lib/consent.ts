// The visitor's answer about measurement (Google Analytics and the Meta Pixel). Nothing is measured
// until it is "po"; the rest of the site never depends on it. The privacy page describes this note;
// update it when it changes.
export type Consent = "po" | "jo";

const KEY = "limoni.matja";

const listeners = new Set<() => void>();
// Some in-app browsers (Instagram) block storage: the answer then holds until the page is closed.
// `over` is what the storage showed when it refused the answer.
let memory: { choice: Consent; over: Consent | null } | null = null;

const parse = (value: string | null): Consent | null => (value === "po" || value === "jo" ? value : null);

function readStorage(): Consent | null {
  try {
    // Reading the global itself throws in some browsers, so it only happens inside the `try`.
    return parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

/**
 * `null` until the person has answered. The invariant: the newest answer wins, wherever it was given.
 * One that could not be stored beats the older one in the storage, until another tab stores a new one.
 */
export function readConsent(): Consent | null {
  const stored = readStorage();
  return memory && (stored === null || stored === memory.over) ? memory.choice : stored;
}

export function saveConsent(choice: Consent) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // Storage blocked or full: `memory` holds it, and an older answer must not come back later.
    try {
      localStorage.removeItem(KEY);
    } catch {}
  }
  const stored = readStorage();
  memory = stored === choice ? null : { choice, over: stored };
  listeners.forEach((listener) => listener());
}

/** Calls back when the answer changes, here or in another tab, or may have while the page was frozen. */
export function onConsentChange(listener: () => void): () => void {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) listener();
  };
  // A page brought back by the Back button heard nothing while it was away.
  const onShow = (event: PageTransitionEvent) => {
    if (event.persisted) listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", fromOtherTab);
  window.addEventListener("pageshow", onShow);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromOtherTab);
    window.removeEventListener("pageshow", onShow);
  };
}
