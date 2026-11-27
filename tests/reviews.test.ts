import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ReviewsCarousel } from "@/components/ReviewsCarousel";
import { business } from "@/lib/business";
import { demoReviews, isPublishable, publishableReviews, reviews, type Review } from "@/lib/reviews";

const base: Review = { quote: "Tekst", author: "Elira K.", source: "Google", approved: "2026-11-20", url: business.googleMapsUrl };

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("reviews", () => {
  it("drops incomplete reviews", () => {
    expect(isPublishable(base)).toBe(true);
    expect(isPublishable({ ...base, quote: " " })).toBe(false);
    expect(isPublishable({ ...base, author: "" })).toBe(false);
    expect(isPublishable({ ...base, url: "http://example.com" })).toBe(false);
    expect(publishableReviews([base, { ...base, author: "" }])).toHaveLength(1);
    // Google reviews are shown because they are public, so they must link to the listing.
    expect(isPublishable({ ...base, url: undefined })).toBe(false);
    expect(isPublishable({ ...base, url: "https://maps.app.goo.gl/another-business" })).toBe(false);
    expect(isPublishable({ ...base, source: "WhatsApp", url: undefined })).toBe(true);
  });

  it("never shows a review without a recorded approval date", () => {
    expect(isPublishable({ ...base, approved: "" })).toBe(false);
    expect(isPublishable({ ...base, approved: "po" })).toBe(false);
    expect(isPublishable({ ...base, approved: undefined } as unknown as Review)).toBe(false);
    expect(isPublishable({ ...base, approved: "2026-19-40" })).toBe(false);
    expect(isPublishable({ ...base, approved: "2026-02-30" })).toBe(false);
  });

  it("ships only complete, real reviews", () => {
    expect(publishableReviews()).toHaveLength(reviews.length);
    // Tomorrow in UTC, so a date approved just after midnight in Tirana (UTC+1/+2) still passes.
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    for (const r of reviews) {
      expect(r.approved <= tomorrow).toBe(true);
      // The founder's own review of the company is never shown.
      expect(r.author).not.toMatch(/^Arbri\b/i);
      expect(r.quote).not.toMatch(/shembull/i);
      expect(r.author).not.toBe("Emri i klientit");
    }
  });

  it("returns no sample cards in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(demoReviews()).toEqual([]);
  });

  it("renders nothing, heading included, while there are no reviews", () => {
    expect(renderToStaticMarkup(createElement(ReviewsCarousel, { reviews: [] }))).toBe("");
  });

  it("applies the same gate to a list passed in", () => {
    const unapproved = { ...base, approved: "" };
    expect(renderToStaticMarkup(createElement(ReviewsCarousel, { reviews: [unapproved] }))).toBe("");
  });

  it("gives a review's source link a 48px tap target and says it opens a new tab", () => {
    const html = renderToStaticMarkup(
      createElement(ReviewsCarousel, { reviews: [base] }),
    );
    expect(html).toContain("Çfarë thonë klientët");
    // No review dates on the site: not the approval date, not a month or year in the visible text.
    expect(html).not.toContain(base.approved);
    expect(html).not.toContain(base.approved.slice(0, 7));
    const text = html.replace(/<[^>]+>/g, " ");
    expect(text).not.toMatch(/\b(janar|shkurt|mars|prill|maj|qershor|korrik|gusht|shtator|tetor|nëntor|dhjetor)\b/i);
    expect(text).not.toMatch(/\b20\d{2}\b/);
    expect(html).toMatch(/<a [^>]*class="[^"]*min-h-12[^"]*"[^>]*>Google<span class="sr-only"> \(hapet në një skedë të re\)/);
  });
});
