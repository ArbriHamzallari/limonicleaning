// Customer reviews for the homepage and /per-biznese (components/home/Reviews.tsx).
//
// Only real reviews go here: copied word for word from where the customer wrote them (Google
// Maps, Facebook, Instagram, WhatsApp with the customer's permission), with the name shown the
// first name and initial (Arbri, 27 Nov 2026). Never write, edit or
// translate a review. The Google rating and count live in lib/google-rating.ts only.
// Word for word wins over the site's copy rules: a quote keeps the customer's own punctuation
// (dashes included) and language; mark a non-Albanian quote with `lang`.
//
// Every review records the date its publication on this site was approved (`approved`); a
// review without it is never shown. A public Google review counts as approved when it links to
// the review on the listing (Arbri, 27 Nov 2026): `approved` is the date he approved showing it.
// Any other source, above all WhatsApp, which has no public page, needs the customer's own
// agreement, and `approved` is the date the customer gave it.
//
// While this list is empty the section renders nothing, heading included.

import { business } from "./business";

export type ReviewSource = "Google" | "Facebook" | "Instagram" | "WhatsApp";

export interface Review {
  /** The customer's own words, unedited. Line breaks are kept. */
  quote: string;
  /** First name and initial, e.g. "Elira K." ("Xh.", "Sh." for Albanian digraphs). */
  author: string;
  source: ReviewSource;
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
// translations. No review dates on the site (Arbri, 27 Nov 2026).
const listing = business.googleMapsUrl;

export const reviews: Review[] = [
  {
    quote:
      "Sherbim shume profesional dhe korrekt. Pastrimi ishte i shkelqyer, cdo gje u be me shume kujdes dhe ambienti u la perfekt. Komunikim shume i mire dhe pune e shpejte. E rekomandoj patjeter dhe do ta perdor perseri.",
    author: "Taulant Xh.",
    source: "Google",
    url: listing,
    approved: "2026-11-27",
  },
  {
    quote:
      "Profesionistaaaa\nTe pa pertuar dhe shume serioze ne punen e Tyre.\nE kam marr kete Kompani per te pastruar Klinken dentare dhe disa Apartamente dhe Pervec Punës se pa pertuar Kishin nje komunikim shume miqesor\nJua rekomandoj pa fund per nje Pastrim profesional t ambjenteve tuaja!🤗🤗",
    author: "Gladiola R.",
    source: "Google",
    url: listing,
    approved: "2026-11-27",
  },
  {
    quote:
      "Sherbim shume profesional dhe korrekt. Pastrim i kujdesshem, cilesi e larte dhe komunikim shume i mire. E rekomandoj!",
    author: "Erion I.",
    source: "Google",
    url: listing,
    approved: "2026-11-27",
  },
  {
    quote: "Sherbim i shkelqyer. Komunikim i sakte. Pune e kryer ne detaj.👏",
    author: "Anisa M.",
    source: "Google",
    url: listing,
    approved: "2026-11-27",
  },
  {
    quote: "Everything perfect, very fast and efficient!",
    author: "Enest Sh.",
    source: "Google",
    url: listing,
    approved: "2026-11-27",
    lang: "en",
  },
  {
    quote: "Excellent work",
    author: "Alesia R.",
    source: "Google",
    url: listing,
    approved: "2026-11-27",
    lang: "en",
  },
  {
    quote:
      '"Shërbim jashtëzakonisht profesional dhe korrekt, i përshtatshëm për mjedise që kërkojnë seriozitet si zyra jonë e avokatisë. Stafi ishte shumë i kujdesshëm, i detajuar dhe diskret. Ambienti shkëlqen dhe prezantohet në mënyrë perfekte për klientët tanë. Rekomandim maksimal!"',
    author: "Ilir C.",
    source: "Google",
    url: listing,
    approved: "2026-12-25",
  },
  {
    quote:
      "Jam shumë e kënaqur me shërbimin e Limoni Cleaning! Ekip shumë korrekt, i sjellshëm dhe profesional. Pastrimi u bë me shumë kujdes dhe ambienti shkëlqen. I rekomandoj pa hezitim!",
    author: "Eralda C.",
    source: "Google",
    url: listing,
    approved: "2026-12-25",
  },
  {
    quote:
      "Very happy with their cleaning service! They are reliable, professional, and do their work with great care. I highly recommend them!",
    author: "Anka P.",
    source: "Google",
    url: listing,
    approved: "2026-12-25",
    lang: "en",
  },
  {
    quote:
      "Excellent service! The cleaning team did an absolutely outstanding job. The apartment was spotless, fresh, and perfectly prepared. They were professional, reliable, attentive to every detail, and clearly take great pride in their work. Everything was handled perfectly, and we couldn't be happier with the result. Highly recommended! ⭐⭐⭐⭐⭐",
    author: "Blue Office",
    source: "Google",
    url: listing,
    approved: "2026-12-25",
    lang: "en",
  },
];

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
    isCalendarDate(review.approved) &&
    (review.url === undefined || review.url.startsWith("https://")) &&
    // A Google review is shown on the strength of being public, so it must link to our listing.
    (review.source !== "Google" || review.url === business.googleMapsUrl)
  );
}

export function publishableReviews(list: Review[] = reviews): Review[] {
  return list.filter(isPublishable);
}

function byAuthor(authors: string[]): Review[] {
  return publishableReviews(reviews.filter((r) => authors.includes(r.author))).sort(
    (a, b) => authors.indexOf(a.author) - authors.indexOf(b.author)
  );
}

/** The long review first, then the three short ones (Arbri, 25 Dec 2026). */
export const homeReviews = () => byAuthor(["Ilir C.", "Eralda C.", "Taulant Xh.", "Anisa M."]);

/** Reviews written by businesses, for /per-biznese. */
export const businessReviews = () => byAuthor(["Ilir C.", "Blue Office"]);
