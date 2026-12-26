// Pages that share data with the homepage: every before/after pair, the guarantee terms,
// the business reviews, and no founder name in customer copy.
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import KerkoOfertePage from "@/app/kerko-oferte/page";
import KushtetPage from "@/app/kushtet/page";
import PerBiznesePage from "@/app/per-biznese/page";
import PunaJonePage from "@/app/puna-jone/page";
import RrethNeshPage from "@/app/rreth-nesh/page";
import { checklistFor } from "@/lib/booking/catalog";
import { BusinessReviews } from "@/components/BusinessReviews";
import { googleRating, googleRatingText, googleRatingUrl } from "@/lib/google-rating";
import { guarantee } from "@/lib/guarantee";
import { proofPairs } from "@/lib/proof";
import { businessReviews } from "@/lib/reviews";
import { getService } from "@/lib/services";

const escaped = (text: string) => renderToStaticMarkup(createElement("p", null, text)).slice(3, -4);
const html = (page: ComponentType) => renderToStaticMarkup(createElement(page));
const quotePage = async () => renderToStaticMarkup(await KerkoOfertePage({ searchParams: Promise.resolve({}) }));

describe("/puna-jone", () => {
  it("shows both photos and the title of every pair", () => {
    const page = html(PunaJonePage);
    for (const pair of proofPairs) {
      expect(page).toContain(escaped(pair.title));
      expect(page).toContain(`alt="${escaped(pair.before.alt)}"`);
      expect(page).toContain(`alt="${escaped(pair.after.alt)}"`);
    }
  });
});

describe("/kushtet", () => {
  it("carries every guarantee term", () => {
    const page = html(KushtetPage);
    expect(page).toContain('id="garancia"');
    expect(guarantee.terms.length).toBeGreaterThan(1);
    for (const term of guarantee.terms) expect(page).toContain(escaped(term));
  });
});

describe("/per-biznese", () => {
  it("shows the reviews of business clients word for word", () => {
    const page = html(PerBiznesePage);
    expect(businessReviews()).toHaveLength(2);
    for (const review of businessReviews()) expect(page).toContain(escaped(review.quote));
  });

  it("says where the reviews come from, with a link to the listing", () => {
    const section = html(PerBiznesePage).split("Çfarë thonë klientët tanë")[1].split("</section>")[0];
    expect(section.replace(/<[^>]+>/g, "")).toContain(escaped(googleRatingText(googleRating)));
    expect(section).toContain(`href="${googleRatingUrl}"`);
  });

  it("drops the heading too when no business review may be shown", () => {
    expect(renderToStaticMarkup(createElement(BusinessReviews, { reviews: [] }))).toBe("");
  });
});

describe("customer copy", () => {
  it.each([
    ["/rreth-nesh", RrethNeshPage],
    ["/kushtet", KushtetPage],
    ["/puna-jone", PunaJonePage],
    ["/per-biznese", PerBiznesePage],
  ])("does not name the founder on %s", (_path, page) => {
    expect(html(page as ComponentType)).not.toContain("Arbri");
  });

  it("does not name the founder on /kerko-oferte", async () => {
    expect(await quotePage()).not.toContain("Arbri");
  });
});

describe("stain exclusions", () => {
  // "Garanci" now names one specific promise, so lists of excluded things must not use the word.
  it("does not list a guarantee as something excluded", () => {
    const page = getService("divane").practical?.excluded ?? [];
    const request = checklistFor("divane", { sofas: 1 }, { outsideTirana: false, priorities: [] }).excluded;
    for (const list of [page, request]) {
      expect(list.join(" ")).toMatch(/njoll/i);
      expect(list.join(" ")).not.toMatch(/garanci/i);
    }
  });
});
