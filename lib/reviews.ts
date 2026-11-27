// Customer reviews for the homepage carousel (components/ReviewsCarousel.tsx).
//
// Only real reviews go here: copied word for word from where the customer wrote them (Google
// Maps, Facebook, Instagram, WhatsApp with the customer's permission), with the name shown the
// way the customer agreed to (for example first name and initial). Never write, edit or
// translate a review, and never add a star rating or a review count (CLAUDE.md, rule 1).
// Word for word wins over the site's copy rules: a quote keeps the customer's own punctuation
// (dashes included) and language; mark a non-Albanian quote with `lang`.
//
// Every review records the date the customer agreed to its publication on this site (`consent`).
// A review without it is never shown. This matters most for WhatsApp, which has no public page.
//
// While this list is empty the carousel renders nothing, heading included.

export type ReviewSource = "Google" | "Facebook" | "Instagram" | "WhatsApp";

export interface Review {
  /** The customer's own words, unedited. */
  quote: string;
  /** Name as the customer agreed to show it, e.g. "Elira K." */
  author: string;
  source: ReviewSource;
  /** Month of the review, "YYYY-MM". */
  month: string;
  /** Public link to the review, when the source has one. */
  url?: string;
  /** Date the customer agreed to publication on limonicleaning.com, "YYYY-MM-DD". Required. */
  consent: string;
  /** Language of the quote when it is not Albanian, e.g. "en". */
  lang?: string;
}

export const reviews: Review[] = [];

const MONTHS = [
  "janar",
  "shkurt",
  "mars",
  "prill",
  "maj",
  "qershor",
  "korrik",
  "gusht",
  "shtator",
  "tetor",
  "nëntor",
  "dhjetor",
];

/** "2026-11" -> "nëntor 2026". Spelled out here, never from Intl (no `sq` data in Chromium). */
export function formatReviewMonth(month: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return "";
  const index = Number(m[2]) - 1;
  return MONTHS[index] ? `${MONTHS[index]} ${m[1]}` : "";
}

/**
 * A real calendar date, "YYYY-MM-DD". No comparison with today here: the page is static and
 * the visitor's clock would give a different list than the build (hydration mismatch).
 * tests/reviews.test.ts fails on a shipped consent date in the future.
 */
function isCalendarDate(value: string | undefined): boolean {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** A review is shown only when every field it needs is present. */
export function isPublishable(review: Review): boolean {
  return (
    review.quote.trim().length > 0 &&
    review.author.trim().length > 0 &&
    formatReviewMonth(review.month) !== "" &&
    isCalendarDate(review.consent) &&
    (review.url === undefined || review.url.startsWith("https://"))
  );
}

export function publishableReviews(list: Review[] = reviews): Review[] {
  return list.filter(isPublishable);
}

/**
 * Development only (`next dev` with ?vleresime-demo): cards that show the layout and say plainly
 * that they are samples. The text is deliberately not plausible as a real review, so it can never
 * pass for one. Returns nothing in production (tests/reviews.test.ts).
 */
export function demoReviews(): Review[] {
  if (process.env.NODE_ENV === "production") return [];
  const sample = (n: number): Review => ({
    quote: `Shembull ${n}. Këtu shfaqet teksti i vlerësimit, fjalë për fjalë siç e ka shkruar klienti.`,
    author: "Emri i klientit",
    source: "Google",
    month: "2026-11",
    consent: "2026-11-27",
  });
  return [1, 2, 3, 4, 5].map(sample);
}
