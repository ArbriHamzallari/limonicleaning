// Whether moving pictures may start on their own: not when the visitor asks for reduced motion or
// Save-Data. Used by the homepage hero video. Browser only.
export function motionAllowed(): boolean {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return !reduced && !saveData;
}
