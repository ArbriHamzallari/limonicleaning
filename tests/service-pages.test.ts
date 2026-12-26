import { existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ServicePageView } from "@/components/ServicePage";
import { assessmentBenefit } from "@/lib/assessment";
import { offerHrefFor } from "@/lib/nav";
import { DEEP_CLEAN_RATE_LEK } from "@/lib/quote";
import { serviceSlugs } from "@/lib/service-index";
import { serviceParts } from "@/lib/service-proof";
import { businessPage, getService, type ServicePageContent } from "@/lib/services";
import { connectors, splitTitle } from "@/lib/split-title";

// The deep-clean page has its own landing (tests/deep-clean-landing.test.ts).
const pages: ServicePageContent[] = [
  ...serviceSlugs.filter((slug) => slug !== "me-themel").map(getService),
  businessPage,
];

const render = (page: ServicePageContent) => renderToStaticMarkup(createElement(ServicePageView, { page }));
const escaped = (value: string) => renderToStaticMarkup(createElement("p", null, value)).slice(3, -4);
const plain = (html: string) =>
  html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");

/** Every sentence the page's content holds, media captions and alts aside. */
function copyOf(page: ServicePageContent): string[] {
  const media = new Set(["photos", "videos", "left", "right"]);
  const found: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") found.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object")
      for (const [key, v] of Object.entries(value))
        if (!media.has(key) && !["kind", "id", "href", "compare"].includes(key)) walk(v);
  };
  walk([page.h1, page.intro, page.overview, page.sections, page.practical, page.closer]);
  if (page.faq.length >= 3) walk(page.faq.map(({ question, answer }) => [question, answer]));
  return found;
}

describe("splitTitle", () => {
  it("keeps the wording and never ends the light half on a connector", () => {
    const titles = pages.flatMap((p) => [
      p.h1,
      p.overview.differsTitle,
      ...[...render(p).matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)].map((m) => plain(m[1])),
    ]);
    for (const title of [...titles, "Në çdo vizitë", "Për kë është", "Si e bëjmë", "Nga puna jonë"]) {
      const { light, bold } = splitTitle(title);
      expect(`${light} ${bold}`.trim()).toBe(title);
      expect(connectors.has(light.split(" ").at(-1)!.toLowerCase()), title).toBe(false);
    }
    expect(splitTitle("Pastrim me themel në Tiranë")).toEqual({ light: "Pastrim", bold: "me themel në Tiranë" });
    expect(splitTitle("Pyetje")).toEqual({ light: "", bold: "Pyetje" });
  });
});

describe.each(pages.map((page) => [page.key, page] as const))("service page %s", (key, page) => {
  const html = render(page);
  const text = plain(html);

  it("has one heading of level one, with the confirmed wording", () => {
    const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
    expect(h1).toHaveLength(1);
    expect(plain(h1[0][1])).toBe(page.h1);
  });

  it("captions every photo it shows, the hero included", () => {
    const { proof, hero } = serviceParts(page);
    if (hero) expect(text).toContain(hero.caption);
    const captions = proof.flatMap((s) => (s.kind === "media" ? (s.photos ?? []) : [])).map((photo) => photo.caption);
    for (const caption of captions) expect(text).toContain(caption);
    if (hero) expect(html.split(`alt="${escaped(hero.alt)}"`)).toHaveLength(2);
  });

  it("says once what the assessment brings", () => {
    expect(text.split(assessmentBenefit)).toHaveLength(2);
  });

  it("shows the same parts in the same order", () => {
    const parts = [...html.matchAll(/<section[^>]*aria-labelledby="([\w-]+)"/g)].map((m) => m[1]);
    expect(parts).toEqual([
      "faqja-titulli",
      "perfshihet-titulli",
      "puna-titulli",
      ...(key === "biznese" ? ["klientet-titulli"] : []),
      "cmimi-titulli",
      "pyetje-titulli",
      "gati-titulli",
    ]);
  });

  it("keeps all of its confirmed copy", () => {
    for (const sentence of copyOf(page)) expect(text).toContain(sentence);
  });

  it("leads to the offer form with its own service, and carries no form", () => {
    const offers = [...html.matchAll(/href="(\/kerko-oferte[^"]*)"/g)].map((m) => m[1]);
    expect(offers.length).toBeGreaterThanOrEqual(3);
    expect(new Set(offers)).toEqual(new Set([offerHrefFor(key)]));
    expect(html).not.toMatch(/<form|id="rezervo"|href="#rezervo"/);
  });

  it("opens with a photo and shows each image once, all of them real files", () => {
    const hero = html.slice(0, html.indexOf('aria-labelledby="perfshihet-titulli"'));
    expect(hero).toContain("<img");
    const srcs = [...html.matchAll(/<img[^>]*?\ssrc="([^"]+)"/g)].map((m) => {
      const url = new URL(m[1].replace(/&amp;/g, "&"), "https://x");
      return url.searchParams.get("url") ?? url.pathname;
    });
    expect(new Set(srcs).size).toBe(srcs.length);
    for (const src of srcs) expect(existsSync(`public${src}`), src).toBe(true);
  });
});

it("does not say every villa price waits for the assessment, since deep cleaning has a starting price", () => {
  const html = plain(render(getService("vila")));
  expect(html).toContain(`nis nga ${DEEP_CLEAN_RATE_LEK} lekë`);
  expect(html).not.toContain("Çmimi përcaktohet pas vlerësimit");
  expect(plain(render(getService("zyra")))).toContain("Çmimi përcaktohet pas vlerësimit");
});

it("keeps the anchors other pages and redirects point to", () => {
  expect(render(getService("airbnb"))).toContain('id="pronare"');
  expect(render(getService("pas-ndertimit"))).toContain('id="apartament-i-ri-tetor-2026"');
});

it("shows the office before and after on the office page", () => {
  const html = render(getService("zyra")).replaceAll("%2F", "/");
  expect(html).toContain("/images/zyre-para-pastrimit.jpg");
  expect(html).toContain("/images/zyre-pas-pastrimit.jpg");
});

it("shows the grey sofa side by side on the sofa page", () => {
  const html = render(getService("divane")).replaceAll("%2F", "/");
  expect(html).toContain("/images/divan-gri-para-pastrimit.jpg");
  expect(html).not.toContain("divan-kafe");
});
