// A clientRequestId returns the existing status link to whoever presents it again, so it must
// be unguessable: crypto only, never a Math.random fallback.
export function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

/**
 * One id per version of a form. The server answers a repeated id with the request it already
 * saved, so an identical retry must keep its id and an edited form needs a new one.
 */
export function requestIdFor() {
  let id = newId();
  let last: string | undefined;
  return (content: unknown): string => {
    const fingerprint = JSON.stringify(content);
    if (last !== undefined && last !== fingerprint) id = newId();
    last = fingerprint;
    return id;
  };
}
