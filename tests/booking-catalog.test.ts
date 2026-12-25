import { describe, expect, it } from "vitest";
import { AFTER_ASSESSMENT, checklistFor, estimateFor, serviceKeys, services, unpricedAddOns, validateAnswers } from "@/lib/booking/catalog";

const ctx = { outsideTirana: false, priorities: [] };

describe("service questions", () => {
  it("every service has its own questions and a media hint", () => {
    for (const k of serviceKeys) {
      expect(services[k].questions.length).toBeGreaterThan(0);
      expect(services[k].mediaHint.length).toBeGreaterThan(10);
    }
    expect(services.divane.questions.map((q) => q.id)).toContain("mattressDouble");
    expect(services.zyra.questions.map((q) => q.id)).toEqual(expect.arrayContaining(["premises", "access", "frequency"]));
    expect(services["me-themel"].questions.map((q) => q.id)).toEqual(
      expect.arrayContaining(["areaM2", "occupancy", "bathrooms", "condition", "sofas", "mattresses"]),
    );
  });

  it("condition wording is neutral", () => {
    const words = JSON.stringify(services).toLowerCase();
    // Whole words only ("pis" must not match "shtëpisë").
    for (const bad of ["pis", "pisët", "e ndotur", "katastrofë", "e tmerrshme", "rrëmujë"])
      expect(words).not.toMatch(new RegExp(`(^|[^a-zë])${bad}([^a-zë]|$)`));
  });

  it("server validation drops unknown keys, clamps counts and requires required choices", () => {
    const { answers, errors } = validateAnswers("me-themel", { areaM2: "80", sofas: 99, hack: "x", bathrooms: "2" });
    expect(answers).toEqual({ areaM2: 80, sofas: 8, bathrooms: 2 });
    expect(errors.propertyType).toBeDefined();
    expect(validateAnswers("divane", { material: "plastike" }).answers).toEqual({});
  });
});

describe("pricing rules", () => {
  it.each(["apartament", "shtepi", "vile"])("deep cleaning (%s): 300 lekë të reja per m², indicative, with assumptions", (propertyType) => {
    const e = estimateFor("me-themel", { propertyType, areaM2: 80, condition: "pa-pastrim-te-thelle" }, ctx);
    expect(e).toMatchObject({ kind: "indicative", amountLek: 24000, amountText: "24.000 lekë të reja", basis: "80 m² × 300 lekë të reja" });
    expect(e.assumptions.join(" ")).toMatch(/shërbim shtesë dhe nuk përfshihet/);
    expect(e.assumptions.join(" ")).toMatch(/paraprak/);
  });

  it("post-construction work and an unknown property type are never priced automatically", () => {
    expect(estimateFor("me-themel", { areaM2: 80 }, ctx).kind).toBe("after-assessment");
    expect(estimateFor("me-themel", { propertyType: "vile", areaM2: 80, condition: "pas-punimeve" }, ctx).kind).toBe("after-assessment");
    expect(estimateFor("me-themel", { propertyType: "apartament", areaM2: 80, condition: "pas-punimeve" }, ctx).kind).toBe("after-assessment");
    expect(estimateFor("pas-ndertimit", { propertyType: "apartament", areaM2: 80 }, ctx).kind).toBe("after-assessment");
  });

  it("services without a confirmed rule say 'Çmimi përcaktohet pas vlerësimit', never zero", () => {
    for (const k of serviceKeys.filter((k) => k !== "me-themel")) {
      const e = estimateFor(k, { areaM2: 80, units: 3 }, ctx);
      expect(e.kind).toBe("after-assessment");
      if (e.kind === "after-assessment") expect(e.reason).toContain(AFTER_ASSESSMENT);
      expect(JSON.stringify(e)).not.toMatch(/\b0 lek/);
    }
  });

  it("outside Tirana adds the transport assumption", () => {
    const e = estimateFor("me-themel", { propertyType: "apartament", areaM2: 80 }, { outsideTirana: true });
    expect(e.assumptions.join(" ")).toMatch(/transportit/);
  });
});

describe("checklists come from templates and answers only", () => {
  it.each(["apartament", "shtepi", "vile"])("deep clean (%s): sofas and mattresses are add-ons, never included", (propertyType) => {
    const c = checklistFor("me-themel", { propertyType, sofas: 1, mattresses: 3, bathrooms: 2, extras: ["furra-frigo"] }, ctx);
    expect(c.included).toContain("Furra dhe frigoriferi nga brenda");
    expect(c.included.join(" ")).not.toMatch(/dyshek|divan/i);
    expect(c.clarify).toEqual(
      expect.arrayContaining([
        "Shërbim shtesë, me çmim të veçantë në ofertë: larja e divanëve (1 divan ose kënd)",
        "Shërbim shtesë, me çmim të veçantë në ofertë: larja e dyshekëve (3 dyshekë)",
      ]),
    );
    expect(c.included.some((l) => l.includes("2 banjo"))).toBe(true);
    expect(c.clarify.join(" ")).toMatch(/Materiali/);
    expect(c.excluded).toContain("Larja dhe hekurosja e rrobave");
  });

  it("deep clean without counted sofas or mattresses lists upholstery as not included", () => {
    const c = checklistFor("me-themel", { propertyType: "apartament", sofas: 0 }, ctx);
    expect(c.excluded).toContain("Larja e divanëve, dyshekëve dhe tapeteve (shërbim shtesë)");
    expect(c.clarify.join(" ")).not.toMatch(/divan|dyshek/i);
  });

  it("add-ons that were not requested are excluded by name, carpets always", () => {
    expect(checklistFor("me-themel", { sofas: 1 }, ctx).excluded).toContain("Larja e dyshekëve dhe tapeteve (shërbim shtesë)");
    expect(checklistFor("me-themel", { mattresses: 1 }, ctx).excluded).toContain("Larja e divanëve dhe tapeteve (shërbim shtesë)");
    expect(checklistFor("me-themel", { sofas: 1, mattresses: 1 }, ctx).excluded).toContain("Larja e tapeteve (shërbim shtesë)");
  });

  it("unpricedAddOns finds requested add-ons, and none in quotes where upholstery was included", () => {
    expect(unpricedAddOns(checklistFor("me-themel", { sofas: 1, mattresses: 2 }, ctx))).toHaveLength(2);
    expect(unpricedAddOns(checklistFor("me-themel", { sofas: 0 }, ctx))).toEqual([]);
    expect(unpricedAddOns({ included: ["Larja e divanit: 1 divan"], excluded: [], clarify: ["Materiali i divanit"], priorities: [] })).toEqual([]);
  });

  it("upholstery lists the items asked about; leather and stains need clarification", () => {
    const c = checklistFor("divane", { sofas: 2, mattressDouble: 1, material: "lekure", stains: "po" }, ctx);
    expect(c.included.join(" ")).toContain("2 divane, 1 dyshek dopio");
    expect(c.clarify.join(" ")).toMatch(/Materiali/);
    expect(c.excluded).toContain("Garanci që çdo njollë do të hiqet");
  });

  it("common areas never include building lifts; priorities are carried through", () => {
    const c = checklistFor("ambiente", { floors: 5 }, { outsideTirana: true, priorities: ["Hyrja kryesore"] });
    expect(c.excluded).toContain("Ashensorët e pallatit");
    expect(c.priorities).toEqual(["Hyrja kryesore"]);
    expect(c.clarify).toContain("Transporti për zonat jashtë Tiranës");
  });

  it("hotels: housekeeping only, never common areas, reception or the hotel kitchen", () => {
    const c = checklistFor("hotele", {}, ctx);
    expect(c.excluded).toContain("Ambientet e përbashkëta, recepsioni dhe kuzhina e hotelit");
    expect(c.included.join(" ")).not.toMatch(/përbashkëta|recepsion/i);
    expect(services.hotele.questions.map((q) => q.id)).not.toContain("commonAreas");
  });

  it("carpets: own line, never claimed as extraction, sizes clarified", () => {
    expect(services.divane.questions.map((q) => q.id)).toContain("carpets");
    const only = checklistFor("divane", { carpets: 2 }, ctx);
    expect(only.included).toContain("Larja e qilimave: 2 qilima ose tapete");
    expect(only.included.join(" ")).not.toMatch(/ekstraktimi/);
    expect(only.clarify).toContain("Përmasat dhe materiali i qilimave, për t'i shënuar në ofertë");
    const mixed = checklistFor("divane", { sofas: 1, carpets: 1 }, ctx);
    expect(mixed.included).toContain("Larja me makineri ekstraktimi: 1 divan");
    expect(mixed.included).toContain("Larja e qilimave: 1 qilim ose tapet");
    const unsure = checklistFor("divane", { carpets: 1, material: "nuk-e-di" }, ctx);
    expect(unsure.clarify.join(" ")).not.toMatch(/ekstraktim/);
    expect(validateAnswers("divane", { carpets: 99 }).answers.carpets).toBe(10);
  });
});
