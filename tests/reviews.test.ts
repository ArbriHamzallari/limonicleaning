import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ReviewsCarousel } from "@/components/ReviewsCarousel";
import { demoReviews, formatReviewMonth, isPublishable, publishableReviews, reviews, type Review } from "@/lib/reviews";

const base: Review = { quote: "Tekst", author: "Elira K.", source: "Google", month: "2026-11", consent: "2026-11-20" };

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("reviews", () => {
  it("spells the month in Albanian", () => {
    expect(formatReviewMonth("2026-11")).toBe("nëntor 2026");
    expect(formatReviewMonth("2026-13")).toBe("");
    expect(formatReviewMonth("nov 2026")).toBe("");
  });

  it("drops incomplete reviews", () => {
    expect(isPublishable(base)).toBe(true);
    expect(isPublishable({ ...base, quote: " " })).toBe(false);
    expect(isPublishable({ ...base, author: "" })).toBe(false);
    expect(isPublishable({ ...base, month: "" })).toBe(false);
    expect(isPublishable({ ...base, url: "http://example.com" })).toBe(false);
    expect(publishableReviews([base, { ...base, author: "" }])).toHaveLength(1);
  });

  it("never shows a review without the customer's recorded consent", () => {
    expect(isPublishable({ ...base, consent: "" })).toBe(false);
    expect(isPublishable({ ...base, consent: "po" })).toBe(false);
    expect(isPublishable({ ...base, consent: undefined } as unknown as Review)).toBe(false);
    expect(isPublishable({ ...base, consent: "2026-19-40" })).toBe(false);
    expect(isPublishable({ ...base, consent: "2026-02-30" })).toBe(false);
  });

  it("ships only complete, real reviews", () => {
    expect(publishableReviews()).toHaveLength(reviews.length);
    const today = new Date().toISOString().slice(0, 10);
    for (const r of reviews) {
      expect(r.consent <= today).toBe(true);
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
    const unconsented = { ...base, consent: "" };
    expect(renderToStaticMarkup(createElement(ReviewsCarousel, { reviews: [unconsented] }))).toBe("");
  });

  it("gives a review's source link a 48px tap target and says it opens a new tab", () => {
    const html = renderToStaticMarkup(
      createElement(ReviewsCarousel, { reviews: [{ ...base, url: "https://maps.app.goo.gl/x" }] }),
    );
    expect(html).toContain("Çfarë thonë klientët");
    expect(html).toMatch(/<a [^>]*class="[^"]*min-h-12[^"]*"[^>]*>Google<span class="sr-only"> \(hapet në një skedë të re\)/);
  });
});
