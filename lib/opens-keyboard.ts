/** The parts of an element needed to tell whether focusing it opens the on-screen keyboard. */
export type FocusTarget = { tagName: string; type?: string; isContentEditable?: boolean };

/** A range input takes focus but never opens the keyboard. */
export function opensKeyboard(el: FocusTarget): boolean {
  if (el.tagName === "INPUT") return el.type !== "range";
  return el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable === true;
}
