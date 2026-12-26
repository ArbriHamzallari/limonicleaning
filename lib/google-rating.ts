import { business } from "./business";

// The Google rating as visitors see it on the public listing (Arbri, 25 Dec 2026). The only place
// with these numbers. Open business.googleMapsUrl signed out, then change rating, count and
// checkedOn together: tests/google-rating.test.ts fails 45 days after checkedOn. Never put it in
// JSON-LD: Google does not allow a business to mark up its own ratings on its own site.
export const googleRating = { rating: 4.8, count: 21, checkedOn: "2026-12-25" };

export const googleRatingUrl = business.googleMapsUrl;

export const RATING_MAX_AGE_DAYS = 45;

/** "4,8": Albanian writes decimals with a comma. */
export function formatRating(rating: number): string {
  return rating.toFixed(1).replace(".", ",");
}

export function googleRatingText({ rating, count }: { rating: number; count: number }): string {
  return `${formatRating(rating)} nga 5 në Google, ${count} vlerësime`;
}

/** Whether a check from `checkedOn` (YYYY-MM-DD) still counts at `now`. */
export function isRatingFresh(checkedOn: string, now: Date): boolean {
  const checked = Date.parse(`${checkedOn}T00:00:00Z`);
  if (Number.isNaN(checked)) return false;
  const age = Math.floor((now.getTime() - checked) / 86_400_000);
  // -1: just after midnight in Tirana it is still the day before in UTC.
  return age >= -1 && age <= RATING_MAX_AGE_DAYS;
}
