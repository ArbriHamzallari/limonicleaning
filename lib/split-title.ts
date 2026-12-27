/** Words that belong with what follows, so the light half never ends on one. */
export const connectors = new Set(["për", "në", "dhe", "i", "e", "të", "nga", "apo", "me", "si", "pas", "na"]);

/**
 * Splits a title in two for SplitHeading. The wording stays exactly the same:
 * `${light} ${bold}` is the title. A title that cannot be split is all bold.
 */
export function splitTitle(title: string): { light: string; bold: string } {
  const words = title.trim().split(/\s+/);
  let at = Math.floor(words.length / 2);
  while (at > 0 && connectors.has(words[at - 1].toLowerCase())) at -= 1;
  if (at === 0 && words.length > 2) {
    // Only connectors before the middle: look for the split further on instead.
    at = Math.floor(words.length / 2);
    while (at < words.length && connectors.has(words[at - 1].toLowerCase())) at += 1;
    if (at === words.length) at = 0;
  }
  return { light: words.slice(0, at).join(" "), bold: words.slice(at).join(" ") };
}
