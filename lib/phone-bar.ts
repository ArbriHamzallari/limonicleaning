import { isPrivatePath } from "./analytics";

/** Pages that are the offer form themselves: the short one and the long one. */
const offerPages = ["/oferta", "/kerko-oferte"];

/** Here a button to the offer form would only throw away what the person has filled in. */
export const isOfferPage = (pathname: string) => offerPages.includes(pathname);

/** What the open pop-up has to match for the bar to step aside: any native dialog that is open. */
export const popupOpenSelector = "dialog[open]";

/** Whether the sticky phone bar is on screen. Its component only measures the three states. */
export function showsPhoneBar(
  pathname: string,
  state: { typing: boolean; covered: boolean; popupOpen: boolean },
): boolean {
  if (state.typing || state.covered || state.popupOpen) return false;
  return !isOfferPage(pathname) && !isPrivatePath(pathname);
}
