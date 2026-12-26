// The pages that are not service pages: one heading, no booking form at the end,
// one offer button, and the anchors other pages and the map link to.
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BlogIndexPage from "@/app/blog/page";
import FaqPage from "@/app/faq/page";
import KerkoOfertePage from "@/app/kerko-oferte/page";
import KontaktPage from "@/app/kontakt/page";
import KushtetPage from "@/app/kushtet/page";
import NotFoundPage from "@/app/not-found";
import PrivatesiaPage from "@/app/privatesia/page";
import PunaJonePage from "@/app/puna-jone/page";
import RrethNeshPage from "@/app/rreth-nesh/page";
import SherbimePage from "@/app/sherbime/page";
import { isQuestionVisible, services, type ServiceKey } from "@/lib/booking/catalog";
import { offerHref } from "@/lib/nav";
import { portfolioProjects } from "@/lib/portfolio";
import { serviceSlugs } from "@/lib/service-index";

const html = (page: ComponentType) => renderToStaticMarkup(createElement(page));
const text = (markup: string) => markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const offerForm = async (sherbimi?: string) =>
  renderToStaticMarkup(await KerkoOfertePage({ searchParams: Promise.resolve(sherbimi ? { sherbimi } : {}) }));

const withClosing: [string, ComponentType, string][] = [
  ["/sherbime", SherbimePage, "Shërbime pastrimi në Tiranë"],
  ["/puna-jone", PunaJonePage, "Puna jonë: para dhe pas pastrimit"],
  ["/rreth-nesh", RrethNeshPage, "Rreth nesh"],
  ["/faq", FaqPage, "Pyetje të shpeshta"],
  ["/kontakt", KontaktPage, "Na kontaktoni"],
];
const plain: [string, ComponentType, string][] = [
  ["/blog", BlogIndexPage, "Blog"],
  ["/kushtet", KushtetPage, "Kushtet e Shërbimit"],
  ["/privatesia", PrivatesiaPage, "Politika e Privatësisë"],
];

const oldLook =
  /\b(?:bg|text|border|ring|divide)-(?:primary|accent|bg|text|border)(?:-[a-z]+)*\b|rounded-(?:full|2xl|3xl|xl|lg)|shadow-/;

describe.each([...withClosing, ...plain])("%s", (_path, Page, title) => {
  const page = html(Page);
  it("has one main heading with the same wording as before", () => {
    const headings = page.match(/<h1[\s\S]*?<\/h1>/g) ?? [];
    expect(headings.map(text)).toEqual([title]);
  });
  it("uses none of the old colours, pills or shadows", () => {
    const classes = [...page.matchAll(/class="([^"]*)"/g)].map((m) => m[1]).join(" ");
    expect(classes.match(oldLook)?.[0]).toBeUndefined();
  });
  it("has no booking form", () => {
    expect(page).not.toContain('id="rezervo"');
    expect(page).not.toContain("data-lead-form");
  });
});

describe.each(withClosing)("%s ending", (_path, Page) => {
  it("ends in the offer button", () => {
    const closing = html(Page).split('id="gati-titulli"')[1];
    expect(closing).toBeDefined();
    expect(closing).toContain(`href="${offerHref}"`);
  });
});

describe("anchors", () => {
  it("/sherbime keeps the helper, the comparison and every group", () => {
    const page = html(SherbimePage);
    for (const id of ["cili-ju-duhet", "rregullt-apo-me-themel", "grupi-1", "grupi-2"]) expect(page).toContain(`id="${id}"`);
  });
  it("/puna-jone keeps the pairs and every project", () => {
    const page = html(PunaJonePage);
    for (const id of ["para-pas", ...portfolioProjects.map((p) => p.id)]) expect(page).toContain(`id="${id}"`);
  });
  it("every jump link points at something on its own page", () => {
    for (const [, Page] of withClosing) {
      const page = html(Page);
      for (const [, id] of page.matchAll(/href="#([^"]+)"/g)) expect(page).toContain(`id="${id}"`);
    }
  });
});

describe("/kerko-oferte", () => {
  it("keeps the long form under one heading", async () => {
    const page = await offerForm();
    expect((page.match(/<h1[\s\S]*?<\/h1>/g) ?? []).map(text)).toEqual(["Kërkoni vlerësim dhe ofertë"]);
    expect(page).toContain("data-lead-form");
  });
  it.each(["biznese", ...serviceSlugs])("a link with ?sherbimi=%s opens that service's own questions", async (key) => {
    const page = text(await offerForm(key)).replace(/&#x27;/g, "'");
    expect(page).toContain("Hapi 2 nga 6");
    const asked = services[key === "biznese" ? "zyra" : (key as ServiceKey)].questions.filter((q) => isQuestionVisible(q, {}));
    expect(asked.length).toBeGreaterThan(0);
    for (const q of asked) {
      expect(page).toContain(q.label);
      if ("options" in q) {
        // "E papërcaktuar" is what /oferta saves when it did not ask; nobody picks it here.
        for (const o of q.options) if (o.hidden) expect(page).not.toContain(o.label); else expect(page).toContain(o.label);
      }
    }
  });
  it("opens a different form for every service", async () => {
    const forms = await Promise.all(serviceSlugs.map((slug) => offerForm(slug)));
    expect(new Set(forms).size).toBe(serviceSlugs.length);
    expect(await offerForm("biznese")).toBe(await offerForm("zyra"));
  });
  it("starts at the choice of service without a known one", async () => {
    for (const key of [undefined, "<script>"]) expect(text(await offerForm(key))).toContain("Hapi 1 nga 6");
  });
});

describe("not found", () => {
  it("offers a way back and uses the new look", () => {
    const page = html(NotFoundPage);
    expect(page).toContain('href="/"');
    const classes = [...page.matchAll(/class="([^"]*)"/g)].map((m) => m[1]).join(" ");
    expect(classes.match(oldLook)?.[0]).toBeUndefined();
  });
});
