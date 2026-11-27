// Customer reviews for the homepage carousel (components/ReviewsCarousel.tsx).
//
// Only real reviews go here: copied word for word from where the customer wrote them (Google
// Maps, Facebook, Instagram, WhatsApp with the customer's permission), with the name shown the
// first name and initial (Arbri, 27 Nov 2026). Never write, edit or
// translate a review, and never add a star rating or a review count (CLAUDE.md, rule 1).
// Word for word wins over the site's copy rules: a quote keeps the customer's own punctuation
// (dashes included) and language; mark a non-Albanian quote with `lang`.
//
// Every review records the date its publication on this site was approved (`approved`); a
// review without it is never shown. A public Google review counts as approved when it links to
// the review on the listing (Arbri, 27 Nov 2026): `approved` is the date he approved showing it.
// Any other source, above all WhatsApp, which has no public page, needs the customer's own
// agreement, and `approved` is the date the customer gave it.
//
// While this list is empty the carousel renders nothing, heading included.

import { business } from "./business";

export type ReviewSource = "Google" | "Facebook" | "Instagram" | "WhatsApp";

export interface Review {
  /** The customer's own words, unedited. Line breaks are kept. */
  quote: string;
  /** First name and initial, e.g. "Elira K." ("Xh.", "Sh." for Albanian digraphs). */
  author: string;
  source: ReviewSource;
  /** Month of the review, "YYYY-MM". */
  month: string;
  /** Public link to the review, when the source has one. */
  url?: string;
  /**
   * Date publication on limonicleaning.com was approved, "YYYY-MM-DD". Required. For a public
   * Google review, the date Arbri approved it; for any other source, the date the customer agreed.
   */
  approved: string;
  /** Language of the quote when it is not Albanian, e.g. "en". */
  lang?: string;
}

// Google Maps reviews as written on the listing (business.googleMapsUrl), originals, not Google's
// translations. Months from Google's relative dates on 27 Nov 2026 ("a month ago", "2 weeks ago").
const listing = business.googleMapsUrl;

export const reviews: Review[] = [
  {
    quote:
      "Sherbim shume profesional dhe korrekt. Pastrimi ishte i shkelqyer, cdo gje u be me shume kujdes dhe ambienti u la perfekt. Komunikim shume i mire dhe pune e shpejte. E rekomandoj patjeter dhe do ta perdor perseri.",
    author: "Taulant Xh.",
    source: "Google",
    month: "2026-10",
    url: listing,
    approved: "2026-11-27",
  },
  {
    quote:
      "Profesionistaaaa\nTe pa pertuar dhe shume serioze ne punen e Tyre.\nE kam marr kete Kompani per te pastruar Klinken dentare dhe disa Apartamente dhe Pervec Punës se pa pertuar Kishin nje komunikim shume miqesor\nJua rekomandoj pa fund per nje Pastrim profesional t ambjenteve tuaja!🤗🤗",
    author: "Gladiola R.",
    source: "Google",
    month: "2026-10",
    url: listing,
    approved: "2026-11-27",
  },
  {
    quote:
      "Sherbim shume profesional dhe korrekt. Pastrim i kujdesshem, cilesi e larte dhe komunikim shume i mire. E rekomandoj!",
    author: "Erion I.",
    source: "Google",
    month: "2026-10",
    url: listing,
    approved: "2026-11-27",
  },
  {
    quote: "Sherbim i shkelqyer. Komunikim i sakte. Pune e kryer ne detaj.👏",
    author: "Anisa M.",
    source: "Google",
    month: "2026-11",
    url: listing,
    approved: "2026-11-27",
  },
  {
    quote: "Everything perfect, very fast and efficient!",
    author: "Enest Sh.",
    source: "Google",
    month: "2026-10",
    url: listing,
    approved: "2026-11-27",
    lang: "en",
  },
  {
    quote: "Excellent work",
    author: "Alesia R.",
    source: "Google",
    month: "2026-10",
    url: listing,
    approved: "2026-11-27",
    lang: "en",
  },
];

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
 * tests/reviews.test.ts fails on a shipped approval date in the future.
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
    isCalendarDate(review.approved) &&
    (review.url === undefined || review.url.startsWith("https://")) &&
    // A Google review is shown on the strength of being public, so it must link to our listing.
    (review.source !== "Google" || review.url === business.googleMapsUrl)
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
    approved: "2026-11-27",
  });
  return [1, 2, 3, 4, 5].map(sample);
}
