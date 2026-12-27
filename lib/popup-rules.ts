import { isPrivatePath } from "./analytics";
import { isOfferPage } from "./phone-bar";

/** What the browser kept about the pop-up. Flags and one time, never who the person is. */
export interface PopupMemory {
  /** It was already on screen in this tab. */
  seenThisVisit: boolean;
  /** When "Jo tani" was chosen, in milliseconds. */
  laterAt: number | null;
  /** The person signed up for the list or sent a request. */
  done: boolean;
}

export interface PopupState {
  pathname: string;
  /** When this page opened, in milliseconds, moved forward by the time it was hidden. */
  arrivedAt: number;
  /** How far the person moved this page by hand, 0 to 1 (`scrollMeter`). */
  scrolled: number;
  /** The pointer has just left the window through the top. */
  leftThroughTop: boolean;
  /** A form field has focus. */
  typing: boolean;
  consentOpen: boolean;
  /** Something else covers the page, such as the phone menu or a full-screen video. */
  dialogOpen: boolean;
  /** `null` when the browser cannot remember, which counts as already seen. */
  memory: PopupMemory | null;
}

/** Matches the consent bar while it is on the page (components/ConsentBar.tsx). */
export const consentBarSelector = "[data-consent-bar]";
/** On the list form in the page while it holds an address or is being sent, also without focus. */
export const listFormBusySelector = "[data-list-form-busy]";

const second = 1000;
const laterFor = 21 * 24 * 60 * 60 * second;
/** The privacy page and the terms are read on purpose. */
const quietPages = ["/privatesia", "/kushtet"];

/** The yellow bar is not shown where it would pull someone away from the offer form. */
export const showsTopBar = (pathname: string) => !isOfferPage(pathname) && !isPrivatePath(pathname);

/** Whether the pop-up may open by itself now. A click on the yellow bar does not ask. */
export function shouldOffer(state: PopupState, now: number): boolean {
  const { pathname, memory } = state;
  if (!showsTopBar(pathname) || quietPages.includes(pathname)) return false;
  if (state.typing || state.consentOpen || state.dialogOpen) return false;

  if (!memory || memory.done || memory.seenThisVisit) return false;
  if (memory.laterAt !== null && now - memory.laterAt < laterFor) return false;

  const onPage = now - state.arrivedAt;
  if (state.scrolled >= 0.5) return true;
  if (state.scrolled >= 0.25 && onPage >= 35 * second) return true;
  return state.leftThroughTop && onPage >= 15 * second;
}

/**
 * Measures how far a person moved the page by hand, as a share of its length. A #link, a restored
 * position or the Back button moves it without them, so the count starts again from where that ends.
 */
export function scrollMeter(position: number) {
  let from = position;
  let byHand = false;
  let furthest = 0;
  return {
    /** The person touched, wheeled or pressed something that can scroll. */
    hand(at: number) {
      if (!byHand) from = at;
      byHand = true;
    },
    /** The page is about to move by itself. */
    jump() {
      byHand = false;
    },
    scroll(to: number, length: number) {
      if (!byHand) from = to;
      else if (length > 0) furthest = Math.max(furthest, Math.abs(to - from) / length);
    },
    share: () => furthest,
  };
}
