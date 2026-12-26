import { readConsent, type Consent } from "./consent";

// Google Analytics 4 and the Meta Pixel. Both load only after "Pranoj" in the consent bar
// (components/Analytics.tsx) and only when their id is set (.env.example). Everything here does
// nothing otherwise, so callers never need to guard calls. Events: docs/measurement.md.
//
// Privacy rule: parameters are page keys, placements, step numbers and percentages only. Never
// names, phone numbers, emails, zones, dates, answers, free text or photos. A WhatsApp click or a
// lead is NOT a sale: outcomes are reconciled by hand (docs/sales-handoff.md).
interface Pixel {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Pixel;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: Pixel;
    _fbq?: Pixel;
  }
}

const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/** Without an id there is nothing to ask about, so the consent bar does not show. */
export const measurementConfigured = Boolean(gaId || pixelId);

export type AnalyticsEvent =
  | "service_view"
  | "quote_cta_click"
  | "whatsapp_click"
  | "phone_click"
  | "form_start"
  | "offer_start"
  | "offer_step"
  | "list_offer_view"
  | "list_signup"
  | "calculator_use"
  | "lead_submitted"
  | "lead_failed"
  | "video_start"
  | "video_progress"
  | "video_complete"
  | "install_offer_view"
  | "install_click"
  | "install_accepted"
  | "install_dismissed";

export type AnalyticsParams = Record<string, string | number>;

// Pages whose URL carries a private token (customer status link, team job sheet) or that only
// the owner sees. The invariant: a document that shows a private URL sends nothing to Google or Meta.
// - Analytics does not load in a document whose first page was private (components/Analytics.tsx).
// - Public pages enter private ones only by a full page load (window.location.assign, plain <a>
//   from outside the app), never next/link or router.push; tests/private-navigation.test.ts
//   fails on a client navigation into a private prefix.
// - The reverse is allowed (the logo on a private page is a next/link), so both kinds of page can
//   share the history of one document. After a refresh on the public one, the Back button would show
//   the private one where the scripts already run: `leaveOnPrivatePage` stops them and reloads.
const PRIVATE_PREFIXES = ["/kerkesa", "/flete-pune", "/cregjistrohu", "/admin"];

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** A document opened on a private page never measures, also after a click through to a public one. */
export const documentStartedPrivate = typeof window !== "undefined" && isPrivatePath(window.location.pathname);

/** Consent is read at every call: it can be withdrawn while the scripts are already running. */
const mayMeasure = () =>
  typeof window !== "undefined" &&
  !documentStartedPrivate &&
  readConsent() === "po" &&
  !isPrivatePath(window.location.pathname);

/** Returns whether the event was handed to Google Analytics. */
export function trackEvent(event: AnalyticsEvent, params?: AnalyticsParams): boolean {
  if (!gaId || !mayMeasure()) return false;
  // A page can send its event as it appears, before components/Analytics.tsx has started Google.
  startGoogle(gaId);
  window.gtag?.("event", event, params);
  return true;
}

/** Meta events never take parameters: the name alone is what the ads learn from. */
function trackPixel(how: "track" | "trackCustom", event: string) {
  if (!mayMeasure() || typeof window.fbq !== "function") return;
  window.fbq(how, event);
}

const countedRequests = new Set<string>();

/**
 * A booking request was saved. Call it before leaving for the private page. The id is only compared
 * here and never sent: a form restored by the Back button can be sent again, the server answers
 * with the same request, and it is not counted twice.
 */
export function trackRequest(clientRequestId: string, params: AnalyticsParams, qualified: boolean) {
  if (countedRequests.has(clientRequestId)) return;
  countedRequests.add(clientRequestId);
  trackEvent("lead_submitted", params);
  if (qualified) trackPixel("track", "Lead");
  else trackPixel("trackCustom", "OfferRequestOther");
}

let countedSignup = false;

/** An address was saved for the free list. Correcting it and sending again is the same sign-up. */
export function trackListSignup(placement: string) {
  if (countedSignup) return;
  countedSignup = true;
  trackEvent("list_signup", { placement });
  trackPixel("track", "CompleteRegistration");
}

let guarded = false;

/**
 * Called before either script is added, so on Back or Forward this listener runs before theirs, at a
 * moment when the address is already the private one. The reload opens it in a document of its own.
 */
function leaveOnPrivatePage() {
  if (guarded) return;
  guarded = true;
  const leave = (event: Event) => {
    if (!isPrivatePath(window.location.pathname)) return;
    event.stopImmediatePropagation();
    // Google also sends a last event as a page closes; the address in it would be the private one.
    if (gaId) (window as unknown as Record<string, boolean>)[gaSwitch] = true;
    window.fbq?.("consent", "revoke");
    window.location.reload();
  };
  window.addEventListener("popstate", leave, { capture: true });
}

function addScript(src: string) {
  leaveOnPrivatePage();
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

const gaSwitch = `ga-disable-${gaId}`;

function startGoogle(id: string) {
  (window as unknown as Record<string, boolean>)[gaSwitch] = false;
  if (window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag.js only understands the `arguments` object, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  // Sends the first page_view; the next ones come from its own history listener.
  window.gtag("config", id);
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
}

let pixelStarted = false;

function startMeta(id: string) {
  if (!window.fbq) loadPixel();
  else if (stopped) window.fbq("consent", "grant");
  if (pixelStarted) return;
  pixelStarted = true;
  // No automatic events: they would send the text of buttons and the names of form fields.
  window.fbq!("set", "autoConfig", false, id);
  // No third argument: that is where customer data for advanced matching would go.
  window.fbq!("init", id);
}

function loadPixel() {
  // Meta's own loader, written out: calls wait in `queue` until fbevents.js takes over.
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Pixel;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  // Every question of /oferta is a history entry; page views are sent by `measurePage` instead.
  fbq.disablePushState = true;
  window.fbq = fbq;
  window._fbq ??= fbq;
  addScript("https://connect.facebook.net/en_US/fbevents.js");
}

let measuredPage: string | null = null;
let stopped = false;

/** Starts what is configured, once per document, and sends the pixel's PageView for a new page. */
export function measurePage(pathname: string) {
  if (!mayMeasure() || isPrivatePath(pathname)) return;
  if (gaId) startGoogle(gaId);
  if (pixelId) startMeta(pixelId);
  stopped = false;
  if (measuredPage === pathname) return;
  measuredPage = pathname;
  trackPixel("track", "PageView");
}

const MEASUREMENT_COOKIE = /^_(ga|gid|fb[pc])/;

/** After "Refuzoj": what already runs in this page goes quiet, and its cookies are removed. */
export function stopMeasurement() {
  stopped = true;
  if (gaId) (window as unknown as Record<string, boolean>)[gaSwitch] = true;
  if (window.fbq && !window.fbq.callMethod) {
    // fbevents.js has not arrived yet and would replay what waits: nothing of it may be sent.
    window.fbq.queue.length = 0;
    pixelStarted = false;
    measuredPage = null;
  }
  window.fbq?.("consent", "revoke");
  const parts = window.location.hostname.split(".");
  // The scripts set their cookies on the widest domain the browser accepts.
  const domains = ["", ...parts.map((_, i) => `; domain=${parts.slice(i).join(".")}`)];
  for (const pair of document.cookie.split("; ")) {
    const name = pair.split("=")[0];
    if (!MEASUREMENT_COOKIE.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

/**
 * The invariant: measurement runs only while the current answer is "po". A no, and an answer that
 * is gone (storage cleared, or a no that could not be stored in another tab), both stop it, also in
 * a document that never measures, because the cookies are shared. `undefined` is not read yet.
 */
export function applyConsent(answer: Consent | null | undefined, pathname: string) {
  if (answer === undefined) return;
  if (answer === "po") measurePage(pathname);
  else stopMeasurement();
}
