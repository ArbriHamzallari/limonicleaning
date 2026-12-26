import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Reviews } from "@/components/home/Reviews";
import { business } from "@/lib/business";
import { googleRatingText, googleRating } from "@/lib/google-rating";
import { businessReviews, homeReviews, isPublishable, publishableReviews, reviews, type Review } from "@/lib/reviews";

const base: Review = { quote: "Tekst", author: "Elira K.", source: "Google", approved: "2026-11-20", url: business.googleMapsUrl };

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

  it("puts the chosen reviews on the homepage, in order, and the business ones on /per-biznese", () => {
    expect(homeReviews().map((r) => r.author)).toEqual(["Ilir C.", "Eralda C.", "Taulant Xh.", "Anisa M."]);
    expect(businessReviews().map((r) => r.author)).toEqual(["Ilir C.", "Blue Office"]);
  });

  it("marks the language of a review that is not in Albanian", () => {
    for (const r of reviews.filter((x) => /\b(the|and|with)\b/i.test(x.quote))) expect(r.lang).toBe("en");
  });

  it("renders nothing, heading included, while there are no reviews", () => {
    expect(renderToStaticMarkup(createElement(Reviews, { reviews: [] }))).toBe("");
  });

  it("applies the same gate to a list passed in", () => {
    const unapproved = { ...base, approved: "" };
    expect(renderToStaticMarkup(createElement(Reviews, { reviews: [unapproved] }))).toBe("");
  });

  it("shows the rating, the quotes and the names, and no dates", () => {
    const html = renderToStaticMarkup(createElement(Reviews, { reviews: [base, { ...base, author: "Dritan P." }] }));
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(text).toContain("Elira K.");
    expect(text).toContain("Dritan P.");
    // The fixed wording, once for screen readers and once in large type, never "me 21 vlerësime".
    expect(text.split(googleRatingText(googleRating))).toHaveLength(3);
    // No review dates on the site: not the approval date, not a month or year in the visible text.
    expect(html).not.toContain(base.approved);
    expect(html).not.toContain(base.approved.slice(0, 7));
    expect(text).not.toMatch(/\b(janar|shkurt|mars|prill|maj|qershor|korrik|gusht|shtator|tetor|nëntor|dhjetor)\b/i);
    expect(text).not.toMatch(/\b20\d{2}\b/);
  });

  it("shows two of the three short reviews on phones", () => {
    const list = ["A", "B", "C", "D"].map((author) => ({ ...base, author }));
    const html = renderToStaticMarkup(createElement(Reviews, { reviews: list }));
    const hidden = [...html.matchAll(/<figure class="([^"]*)"/g)].map((m) => m[1].includes("max-[820px]:hidden"));
    expect(hidden).toEqual([false, false, true, false]);
  });

  it("gives the link to the listing a 48px tap target and says it opens a new tab", () => {
    const html = renderToStaticMarkup(createElement(Reviews, { reviews: [base] }));
    const link = html.match(/<a [^>]*>Lexojini të gjitha në Google.*?<\/a>/)?.[0] ?? "";
    expect(link).toContain(`href="${business.googleMapsUrl}"`);
    expect(link).toMatch(/class="[^"]*min-h-12/);
    expect(link).toContain('<span class="sr-only"> (hapet në një skedë të re)</span>');
  });
});
