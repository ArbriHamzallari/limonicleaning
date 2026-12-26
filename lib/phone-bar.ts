import { isPrivatePath } from "./analytics";

/** Pages that are the offer form themselves. /oferta arrives in Task 4 of the premium funnel. */
const offerPages = ["/oferta", "/kerko-oferte"];

/** What the open pop-up has to match for the bar to step aside: any native dialog that is open. */
export const popupOpenSelector = "dialog[open]";

/** Whether the sticky phone bar is on screen. Its component only measures the three states. */
export function showsPhoneBar(
  pathname: string,
  state: { typing: boolean; covered: boolean; popupOpen: boolean },
): boolean {
  if (state.typing || state.covered || state.popupOpen) return false;
  return !offerPages.includes(pathname) && !isPrivatePath(pathname);
}
