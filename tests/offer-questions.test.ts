import { describe, expect, it } from "vitest";
import { checklistFor, estimateFor, services, unpricedAddOns, validateAnswers } from "@/lib/booking/catalog";
import { answerLines } from "@/lib/booking/requests";
import {
  AREA_DEFAULT_M2,
  AREA_MAX_M2,
  AREA_MIN_M2,
  STEP_COUNT,
  answerTo,
  cleanSavedAnswers,
  firstOpenStep,
  isQualified,
  offerPreset,
  questionsFor,
  summaryLabel,
  timingLabel,
  toRequest,
  whatOptions,
  type OfferAnswers,
} from "@/lib/offer/questions";

const home: OfferAnswers = { what: "apartament-themel", areaM2: 80, concern: "kuzhina", timing: "sa-me-shpejt", zone: "tirane" };
const sofa: OfferAnswers = { what: "divane", quantity: "dy-tri", material: "peliure", timing: "kete-muaj", zone: "durres" };

const estimate = (a: OfferAnswers) => {
  const r = toRequest(a);
  const checked = validateAnswers(r.service, r.answers);
  return estimateFor(r.service, checked.answers, { outsideTirana: false });
};

describe("toRequest: every answer to the first question becomes a request the server accepts", () => {
  it.each([
    ["apartament-themel", "me-themel", { propertyType: "apartament", areaM2: 80 }],
    ["shtepi-themel", "me-themel", { propertyType: "shtepi", areaM2: 80 }],
    ["rregullt", "apartamente", { propertyType: "e-papercaktuar", areaM2: 80 }],
    ["biznes", "tjeter", { description: "Biznes, hotel ose pallat", areaM2: 80 }],
    ["punime", "pas-ndertimit", { propertyType: "e-papercaktuar", areaM2: 80 }],
  ] as const)("%s is saved as %s", (what, service, answers) => {
    const r = toRequest({ ...home, what });
    expect(r.service).toBe(service);
    expect(r.answers).toEqual(answers);
    expect(r.timing).toBe("sa-me-shpejt");
    const checked = validateAnswers(r.service, r.answers);
    expect(checked.errors).toEqual({});
    expect(checked.answers).toEqual(answers);
  });

  it("saves sofas and mattresses with the material, and the quantity as words, never as a count", () => {
    const r = toRequest(sofa);
    expect(r.service).toBe("divane");
    expect(r.answers).toEqual({ material: "peliure" });
    expect(r.priorities).toEqual(["Dy ose tri copë"]);
    const checked = validateAnswers(r.service, r.answers);
    expect(checked.errors).toEqual({});
    expect(checked.answers).toEqual({ material: "peliure" });
  });

  it("keeps an unknown area as an answer, not as a missing one", () => {
    const r = toRequest({ ...home, areaM2: "nuk-e-di" });
    expect(r.answers.areaM2).toBe("nuk-e-di");
    expect(validateAnswers(r.service, r.answers).answers.areaM2).toBe("nuk-e-di");
  });

  it("does not carry a size or a concern left over from another service", () => {
    const r = toRequest({ ...home, ...sofa });
    expect(r.answers).toEqual({ material: "peliure" });
    expect(r.priorities).toEqual(["Dy ose tri copë"]);
    const back = toRequest({ ...sofa, ...home });
    expect(back.answers).toEqual({ propertyType: "apartament", areaM2: 80 });
    expect(back.priorities).toEqual(["Kuzhina"]);
  });

  it("says that sofas chosen with a deep clean have their own price", () => {
    expect(toRequest({ ...home, concern: "divanet" }).priorities).toEqual(["Divanët dhe dyshekët, me ofertë më vete"]);
  });

  it.each(["apartament-themel", "shtepi-themel"] as const)("records sofas chosen with %s as an add-on without a price", (what) => {
    const r = toRequest({ ...home, what, concern: "divanet" });
    const { answers, errors } = validateAnswers(r.service, r.answers);
    expect(errors).toEqual({});
    const checklist = checklistFor(r.service, answers, { outsideTirana: false, priorities: r.priorities });
    // The guard that stops a total from being sent while the sofas have no price.
    expect(unpricedAddOns(checklist)).toEqual(["Shërbim shtesë, me çmim të veçantë në ofertë: larja e divanëve dhe dyshekëve"]);
    expect(checklist.excluded.join()).not.toMatch(/divanëve|dyshekëve/);
    expect(checklist.included.join()).not.toMatch(/divan|dyshek/i);
    expect(answerLines(r.service, answers).map((l) => l.value)).toEqual([expect.any(String), "80 m²"]);
  });

  it("tells the team that a home wants regular cleaning, which the service name leaves open", () => {
    expect(toRequest({ ...home, what: "rregullt" }).priorities).toEqual(["Çdo javë ose muaj", "Kuzhina"]);
  });

  it("refuses to build a request from unfinished answers", () => {
    expect(() => toRequest({ what: "apartament-themel" })).toThrow();
    expect(() => toRequest({})).toThrow();
  });
});

describe("a starting price exists only for deep cleaning of a home", () => {
  it.each(whatOptions.map((o) => o.value))("%s", (what) => {
    const answers: OfferAnswers = what === "divane" ? sofa : { ...home, what };
    const priced = what === "apartament-themel" || what === "shtepi-themel";
    expect(estimate(answers).kind === "indicative").toBe(priced);
  });

  it("not when the area is unknown", () => {
    expect(estimate({ ...home, areaM2: "nuk-e-di" }).kind).not.toBe("indicative");
  });

  it("the whole slider stays inside the range that has a price", () => {
    for (const areaM2 of [AREA_MIN_M2, AREA_DEFAULT_M2, AREA_MAX_M2]) expect(estimate({ ...home, areaM2 }).kind).toBe("indicative");
    expect([AREA_MIN_M2, AREA_MAX_M2]).toEqual([20, 400]);
  });
});

describe("the questions", () => {
  it("are five, then the contact step", () => {
    expect(STEP_COUNT).toBe(6);
    expect(questionsFor(home).map((q) => q.id)).toEqual(["what", "areaM2", "concern", "timing", "zone"]);
    expect(questionsFor(sofa).map((q) => q.id)).toEqual(["what", "quantity", "material", "timing", "zone"]);
  });

  it.each(["biznes", "punime"] as const)("do not call the place of %s a house", (what) => {
    const labels = (a: OfferAnswers) => questionsFor(a).find((q) => q.id === "concern")!.options.map((o) => o.label);
    expect(labels(home)).toContain("Gjithë shtëpia");
    expect(labels({ ...home, what })).toContain("Gjithë ambienti");
    expect(labels({ ...home, what })).not.toContain("Gjithë shtëpia");
  });

  it("know the first one that is still open", () => {
    expect(firstOpenStep({})).toBe(0);
    expect(firstOpenStep({ what: "punime" })).toBe(1);
    expect(firstOpenStep(home)).toBe(5);
    expect(firstOpenStep({ ...home, what: "divane" })).toBe(1);
  });

  it("name every timing answer for the owner", () => {
    expect(timingLabel("sa-me-shpejt")).toBe("Sa më shpejt");
    expect(timingLabel("po-shoh-cmimet")).toBe("Tani po shoh çmimet");
    expect(timingLabel("dicka")).toBeNull();
    expect(timingLabel(null)).toBeNull();
  });
});

describe("answers kept for a refresh", () => {
  it("come back only when they are real answers, and never with contact details", () => {
    expect(cleanSavedAnswers({ ...home, name: "Ana", phone: "0681234567", email: "a@b.al" })).toEqual(home);
    expect(cleanSavedAnswers({ what: "x", areaM2: 5000, timing: 3, zone: "tirane" })).toEqual({ zone: "tirane" });
    expect(cleanSavedAnswers(null)).toEqual({});
    expect(cleanSavedAnswers("x")).toEqual({});
  });
});

describe("a button on a service page carries its service", () => {
  it.each([
    ["pas-ndertimit", { what: "punime" }],
    ["divane", { what: "divane" }],
    ["biznese", { what: "biznes" }],
    ["zyra", { what: "biznes", businessKind: "zyra" }],
    ["hotele", { what: "biznes", businessKind: "hotele" }],
    ["ambiente", { what: "biznes", businessKind: "ambiente" }],
    ["airbnb", { what: "biznes", businessKind: "airbnb" }],
  ])("%s", (key, preset) => expect(offerPreset(key)).toEqual(preset));

  it("asks when the page fits more than one answer, or is unknown", () => {
    for (const key of ["me-themel", "apartamente", "vila", "x", null]) expect(offerPreset(key)).toBeNull();
  });

  it("writes the business page into the description, and only for a business", () => {
    expect(toRequest({ ...home, what: "biznes", businessKind: "zyra" }).answers.description).toBe("Biznes, hotel ose pallat: zyrë");
    expect(toRequest({ ...home, what: "biznes", businessKind: "airbnb" }).answers.description).toBe("Biznes, hotel ose pallat: Airbnb");
    expect(toRequest({ ...home, businessKind: "zyra" }).answers).toEqual({ propertyType: "apartament", areaM2: 80 });
  });
});

describe("the option for a property type nobody asked about", () => {
  it("is accepted by the server but marked hidden for the long form", () => {
    for (const key of ["apartamente", "pas-ndertimit"] as const) {
      const q = services[key].questions.find((x) => x.id === "propertyType")!;
      const option = q.type === "choice" ? q.options.find((o) => o.value === "e-papercaktuar") : undefined;
      expect(option?.hidden).toBe(true);
    }
  });

  it("does not exist for deep cleaning, where the type decides the price", () => {
    expect(validateAnswers("me-themel", { propertyType: "e-papercaktuar" }).errors).not.toEqual({});
  });
});

describe("the summary on the thank-you page", () => {
  it("names the service in the customer's words", () => {
    expect(summaryLabel("me-themel", { propertyType: "apartament", areaM2: 80 })).toBe("Apartament, me themel, 80 m²");
    expect(summaryLabel("me-themel", { propertyType: "vile", areaM2: "nuk-e-di" })).toBe("Vilë, me themel");
    expect(summaryLabel("pas-ndertimit", { propertyType: "e-papercaktuar", areaM2: 120 })).toBe(`${services["pas-ndertimit"].label}, 120 m²`);
    expect(summaryLabel("tjeter", { description: "Biznes, hotel ose pallat: zyrë", areaM2: 90 })).toBe("Biznes, hotel ose pallat: zyrë, 90 m²");
    expect(summaryLabel("tjeter", { description: "Jam Ana, 0681234567" })).toBe(services.tjeter.label);
    expect(summaryLabel("divane", { material: "peliure" })).toBe(services.divane.label);
  });
});

describe("windows as the main worry", () => {
  it.each(["apartament-themel", "shtepi-themel"] as const)("puts them in the scope of %s without changing the price", (what) => {
    const r = toRequest({ ...home, what, concern: "xhamat" });
    expect(r.answers.extras).toEqual(["xhamat"]);
    expect(checklistFor(r.service, r.answers, { outsideTirana: false, priorities: r.priorities }).included).toContain("Xhamat, kornizat dhe binarët e arritshëm");
    expect(estimate({ ...home, what, concern: "xhamat" })).toEqual(estimate({ ...home, what }));
  });
});

describe("answerTo", () => {
  it("drops the kind of business a page had preselected once the first question is answered by hand", () => {
    const fromOffices: OfferAnswers = { ...offerPreset("zyra"), areaM2: 80, concern: "kuzhina", timing: "kete-muaj", zone: "tirane" };
    expect(toRequest(fromOffices).answers.description).toBe("Biznes, hotel ose pallat: zyrë");
    expect(toRequest({ ...fromOffices, ...answerTo("what", "biznes") }).answers.description).toBe("Biznes, hotel ose pallat");
  });

  it("touches nothing else for the other questions", () => {
    expect(answerTo("zone", "durres")).toEqual({ zone: "durres" });
  });
});

describe("isQualified: which event Meta learns from", () => {
  it("is true only for soon and inside the area of the ads", () => {
    const yes: [string, string][] = [];
    for (const timing of ["sa-me-shpejt", "kete-muaj", "me-vone", "po-shoh-cmimet"] as const) {
      for (const zone of ["tirane", "kamez", "durres", "tjeter"] as const) {
        if (isQualified({ timing, zone })) yes.push([timing, zone]);
      }
    }
    expect(yes).toEqual([
      ["sa-me-shpejt", "tirane"],
      ["sa-me-shpejt", "kamez"],
      ["sa-me-shpejt", "durres"],
      ["kete-muaj", "tirane"],
      ["kete-muaj", "kamez"],
      ["kete-muaj", "durres"],
    ]);
  });

  it("is false while an answer is missing", () => {
    expect(isQualified({ timing: "sa-me-shpejt" })).toBe(false);
    expect(isQualified({ zone: "tirane" })).toBe(false);
  });
});
