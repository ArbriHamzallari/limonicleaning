import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResidentialDeepCleaningLanding } from "@/components/ResidentialDeepCleaningLanding";
import { deepCleanFaq } from "@/lib/content";
import { assessmentBenefit, assessmentBenefitText, assessmentRoutes, visitNote } from "@/lib/assessment";
import { offerHrefFor } from "@/lib/nav";
import { proofPairs } from "@/lib/proof";
import { DEEP_CLEAN_EXAMPLE_M2, DEEP_CLEAN_RATE_LEK, deepCleanExampleTotal } from "@/lib/quote";
import { getService } from "@/lib/services";

const html = renderToStaticMarkup(createElement(ResidentialDeepCleaningLanding));
const visible = html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
const escaped = (value: string) => renderToStaticMarkup(createElement("p", null, value)).slice(3, -4);
const text = visible.replace(/<[^>]+>/g, "");

describe("deep-clean landing", () => {
  it("has one h1 with the confirmed wording", () => {
    const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
    expect(h1).toHaveLength(1);
    expect(h1[0][1].replace(/<[^>]+>/g, "")).toBe("Pastrim me themel në Tiranë, deri në detaj");
  });

  it("shows the five parts in order", () => {
    const order = ["faqja-titulli", "perfshihet-titulli", "puna-titulli", "cmimi-titulli", "pyetje-titulli"].map((id) =>
      html.indexOf(`id="${id}"`),
    );
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("keeps the anchors other pages and campaigns link to", () => {
    for (const id of ["cfare-eshte", "cfare-perfshin", "sherbime-shtese", "cmimi", "puna-jone", "vleresimi", "para-pastrimit"])
      expect(html.split(`id="${id}"`), id).toHaveLength(2);
  });

  it("opens with one button that asks for an assessment, with the service chosen", () => {
    const hero = html.slice(html.indexOf("data-hero"), html.indexOf('id="perfshihet-titulli"'));
    const offers = hero.split(`href="${offerHrefFor("me-themel")}"`);
    expect(offers).toHaveLength(2);
    expect(offers[1].replace(/<[^>]+>/g, "")).toContain("Kërko vlerësim");
  });

  it("sends every offer button to the form with the service chosen, and has no form of its own", () => {
    expect(html).not.toContain('id="rezervo"');
    expect(html).not.toContain("<form");
    const targets = [...html.matchAll(/href="(\/kerko-oferte[^"]*|\/oferta[^"]*)"/g)].map((m) => m[1]);
    expect(targets.length).toBeGreaterThanOrEqual(3);
    expect(new Set(targets)).toEqual(new Set([offerHrefFor("me-themel")]));
  });

  it("states the starting price with its example and conditions", () => {
    expect(text).toContain(`nga ${DEEP_CLEAN_RATE_LEK} lekë të reja/m²`);
    expect(text).toContain(`${DEEP_CLEAN_EXAMPLE_M2} m² × ${DEEP_CLEAN_RATE_LEK} = ${deepCleanExampleTotal} lekë të reja`);
    expect(text).toContain("Totali konfirmohet në ofertën me shkrim");
    expect(text).toContain("Zyrat, pastrimi pas ndërtimit dhe shërbimet e tjera marrin ofertën e tyre");
  });

  it("keeps upholstery as an add-on and no visit called free", () => {
    expect(text).toContain("Çmimi shënohet veçmas në ofertë");
    expect(text).not.toMatch(/vizit[ëa][^.]{0,40}(falas|pa pagesë)/i);
  });

  it("keeps the assessment copy, overview and every question", () => {
    const { overview } = getService("me-themel");
    const copy = [
      assessmentBenefit,
      assessmentBenefitText,
      visitNote,
      overview.what,
      overview.differs,
      ...assessmentRoutes.flatMap((route) => [route.title, route.text]),
      ...deepCleanFaq.flatMap((item) => [item.question, item.answer]),
    ];
    for (const line of copy) expect(text).toContain(escaped(line));
  });

  it("keeps the lists of what is included, extra, left out and needed beforehand", () => {
    for (const line of [
      "50+ prona",
      "Mbi 10 vjet përvojë",
      "Banakët, dollapët nga brenda, furra, frigoriferi",
      "Pllakat, lavamanët, dushi, tualeti, pasqyrat",
      "Mbetjet pas punimeve: ky pastrim vlerësohet veçmas",
      "Larja dhe hekurosja e rrobave",
      "Largimi i mbetjeve të mëdha të ndërtimit dhe lyerja e mureve",
      "Rimbushja e produkteve të konsumit",
      "Largoni nga sipërfaqet sendet personale dhe të vlefshme",
    ])
      expect(text).toContain(line);
    expect(html).toContain('id="gati-titulli"');
  });

  it("shows no photo twice", () => {
    const sources = [...html.matchAll(/<img[^>]*? src="([^"]+)"/g)].map((m) => m[1]);
    expect(sources.length).toBeGreaterThan(0);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it("shows the bathroom before and after pairs", () => {
    for (const id of ["dushi", "sifoni"]) {
      const pair = proofPairs.find((item) => item.id === id)!;
      expect(html).toContain(escaped(pair.before.alt));
      expect(html).toContain(escaped(pair.after.alt));
    }
  });

  it("never names the founder", () => {
    expect(text).not.toContain("Arbri");
  });
});
