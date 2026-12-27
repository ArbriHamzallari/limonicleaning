import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GoogleRating } from "@/components/home/GoogleRating";
import { business } from "@/lib/business";
import { googleRating, googleRatingText, isRatingFresh } from "@/lib/google-rating";

describe("Google rating", () => {
  it("writes the rating the Albanian way, with a comma", () => {
    expect(googleRatingText({ rating: 4.8, count: 21 })).toBe("4,8 nga 5 në Google, 21 vlerësime");
    expect(googleRatingText({ rating: 5, count: 30 })).toBe("5,0 nga 5 në Google, 30 vlerësime");
  });

  it("counts a check as fresh for 45 days and never when it is in the future or malformed", () => {
    const now = new Date("2026-12-25T12:00:00Z");
    expect(isRatingFresh("2026-12-25", now)).toBe(true);
    expect(isRatingFresh("2026-11-10", now)).toBe(true);
    expect(isRatingFresh("2026-11-09", now)).toBe(false);
    expect(isRatingFresh("2026-12-27", now)).toBe(false);
    expect(isRatingFresh("dje", now)).toBe(false);
  });

  // Fails on purpose when the shown number was last checked more than 45 days ago. Open
  // business.googleMapsUrl signed out, then update rating, count and checkedOn together.
  it("was checked on the public listing in the last 45 days", () => {
    expect(isRatingFresh(googleRating.checkedOn, new Date())).toBe(true);
  });

  it("always links the rating to the listing", () => {
    const html = renderToStaticMarkup(createElement(GoogleRating));
    expect(html).toContain(`href="${business.googleMapsUrl}"`);
    expect(html.replace(/<[^>]+>/g, "")).toContain(googleRatingText(googleRating));
    expect(html).not.toContain(googleRating.checkedOn);
  });
});
