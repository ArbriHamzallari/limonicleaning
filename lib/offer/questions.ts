import { zoneLabels } from "../booking/zones";
import { services, type Answers, type ServiceKey } from "../booking/catalog";
import { ESTIMATE_MAX_M2, ESTIMATE_MIN_M2 } from "../quote";

// The questions of /oferta and how their answers become a booking request.
// One list drives the screens, what is kept for a refresh and what is sent, so a new answer
// is added here only. The rules for prices and scope stay in lib/booking/catalog.ts.

export const AREA_MIN_M2 = ESTIMATE_MIN_M2;
export const AREA_MAX_M2 = ESTIMATE_MAX_M2;
export const AREA_STEP_M2 = 5;
export const AREA_DEFAULT_M2 = 80;

const option = <V extends string>(value: V, label: string) => ({ value, label });
type ValueOf<T extends readonly { value: string }[]> = T[number]["value"];

export const whatOptions = [
  option("apartament-themel", "Apartament, me themel"),
  option("shtepi-themel", "Shtëpi ose vilë, me themel"),
  option("rregullt", "Banesën, çdo javë ose muaj"),
  option("divane", "Divanë ose dyshekë"),
  option("biznes", "Biznes, hotel ose pallat"),
  option("punime", "Pas punimeve"),
] as const;

const concernOptions = [
  option("kuzhina", "Kuzhina"),
  option("banja", "Banja"),
  option("xhamat", "Xhamat"),
  option("divanet", "Divanët dhe dyshekët"),
  option("gjithe", "Gjithë shtëpia"),
] as const;

/** Saved as words. "Dy ose tri" is not a number, and a guessed one would end up in an offer. */
const quantityOptions = [
  option("nje", "Një"),
  option("dy-tri", "Dy ose tri"),
  option("kater-e-me-shume", "Katër ose më shumë"),
] as const;
const quantityPriority: Record<Quantity, string> = {
  nje: "Një copë",
  "dy-tri": "Dy ose tri copë",
  "kater-e-me-shume": "Katër copë ose më shumë",
};

/** Values of the `material` question in the catalogue. */
const materialOptions = [option("peliure", "Pëlhurë"), option("lekure", "Lëkurë"), option("nuk-e-di", "Nuk e di")] as const;

export const timingOptions = [
  option("sa-me-shpejt", "Sa më shpejt"),
  option("kete-muaj", "Këtë muaj"),
  option("me-vone", "Më vonë"),
  option("po-shoh-cmimet", "Tani po shoh çmimet"),
] as const;

const zoneOptions = [
  option("tirane", zoneLabels.tirane),
  option("kamez", zoneLabels.kamez),
  option("durres", zoneLabels.durres),
  option("tjeter", zoneLabels.tjeter),
] as const;

export type What = ValueOf<typeof whatOptions>;
export type Concern = ValueOf<typeof concernOptions>;
export type Quantity = ValueOf<typeof quantityOptions>;
export type Material = ValueOf<typeof materialOptions>;
export type Timing = ValueOf<typeof timingOptions>;
export type Zone = ValueOf<typeof zoneOptions>;

export const timings = timingOptions.map((o) => o.value) as [Timing, ...Timing[]];

/** The timing answer as the customer read it, or null for a request that has none. */
export function timingLabel(value: string | null | undefined): string | null {
  return timingOptions.find((o) => o.value === value)?.label ?? null;
}

const SOON: readonly Timing[] = ["sa-me-shpejt", "kete-muaj"];
const AD_ZONES: readonly Zone[] = ["tirane", "kamez", "durres"];

/**
 * Wants the cleaning soon, in the area the ads are for. It only decides which event Meta learns
 * from: every request is saved, reaches the owner and gets the same confirmation page.
 */
export function isQualified({ timing, zone }: Pick<OfferAnswers, "timing" | "zone">): boolean {
  return timing !== undefined && zone !== undefined && SOON.includes(timing) && AD_ZONES.includes(zone);
}

/** Service pages that belong to "Biznes, hotel ose pallat", as the team reads them. */
const businessKinds = {
  zyra: "zyrë",
  hotele: "hotel",
  ambiente: "ambiente të përbashkëta",
  airbnb: "Airbnb",
} as const;
export type BusinessKind = keyof typeof businessKinds;
const isBusinessKind = (key: string): key is BusinessKind => Object.hasOwn(businessKinds, key);
const BUSINESS_DESCRIPTION = "Biznes, hotel ose pallat";
const businessDescription = (kind?: BusinessKind) => (kind ? `${BUSINESS_DESCRIPTION}: ${businessKinds[kind]}` : BUSINESS_DESCRIPTION);

/** Never holds a name, phone or email: these answers are kept in sessionStorage. */
export interface OfferAnswers {
  what?: What;
  /** The business page the person came from, if any. */
  businessKind?: BusinessKind;
  areaM2?: number | "nuk-e-di";
  concern?: Concern;
  quantity?: Quantity;
  material?: Material;
  timing?: Timing;
  zone?: Zone;
}

export interface OfferQuestion {
  id: Exclude<keyof OfferAnswers, "businessKind">;
  /** The two halves of the heading (light, bold). */
  light: string;
  bold: string;
  options: readonly { value: string; label: string }[];
}

const area: OfferQuestion = { id: "areaM2", light: "Sa e madhe", bold: "është prona?", options: [] };

/** The five questions for these answers. Sofas are counted, everything else is measured. */
export function questionsFor(a: OfferAnswers): OfferQuestion[] {
  const middle: OfferQuestion[] =
    a.what === "divane"
      ? [
          { id: "quantity", light: "Sa copë", bold: "do të lajmë?", options: quantityOptions },
          { id: "material", light: "Nga çfarë", bold: "materiali janë?", options: materialOptions },
        ]
      : [area, { id: "concern", light: "Çfarë ju", bold: "shqetëson më shumë?", options: concernsFor(a.what) }];
  return [
    { id: "what", light: "Çfarë doni", bold: "të pastrojmë?", options: whatOptions },
    ...middle,
    { id: "timing", light: "Kur ju duhet", bold: "pastrimi?", options: timingOptions },
    { id: "zone", light: "Ku ndodhet", bold: "prona?", options: zoneOptions },
  ];
}

function concernsFor(what?: What) {
  // An office or a building is not a house, and construction work can be in either.
  if (what !== "biznes" && what !== "punime") return concernOptions;
  return concernOptions.map((o) => (o.value === "gjithe" ? option("gjithe", "Gjithë ambienti") : o));
}

/** Five questions and the contact step. */
export const STEP_COUNT = 6;

/** Index of the first question without an answer; 5 (the contact step) when all have one. */
export function firstOpenStep(a: OfferAnswers): number {
  const questions = questionsFor(a);
  const open = questions.findIndex((q) => a[q.id] === undefined);
  return open === -1 ? questions.length : open;
}

/** The answers of an earlier load of this page. Anything that is not a known answer is dropped. */
export function cleanSavedAnswers(raw: unknown): OfferAnswers {
  if (!raw || typeof raw !== "object") return {};
  const v = raw as Record<string, unknown>;
  const pick = <T extends string>(options: readonly { value: T }[], value: unknown) => options.find((o) => o.value === value)?.value;
  const areaM2 = v.areaM2;
  const inRange = typeof areaM2 === "number" && Number.isInteger(areaM2) && areaM2 >= AREA_MIN_M2 && areaM2 <= AREA_MAX_M2;
  const all: OfferAnswers = {
    what: pick(whatOptions, v.what),
    businessKind: typeof v.businessKind === "string" && isBusinessKind(v.businessKind) ? v.businessKind : undefined,
    areaM2: areaM2 === "nuk-e-di" || inRange ? (areaM2 as OfferAnswers["areaM2"]) : undefined,
    concern: pick(concernOptions, v.concern),
    quantity: pick(quantityOptions, v.quantity),
    material: pick(materialOptions, v.material),
    timing: pick(timingOptions, v.timing),
    zone: pick(zoneOptions, v.zone),
  };
  return Object.fromEntries(Object.entries(all).filter(([, value]) => value !== undefined));
}

/**
 * What `?sherbimi=<key>` answers before the person does. Only pages that fit exactly one answer:
 * deep cleaning, homes and villas each fit two or three, so there the first question is asked.
 */
export function offerPreset(key: string | null): Pick<OfferAnswers, "what" | "businessKind"> | null {
  if (key === "pas-ndertimit") return { what: "punime" };
  if (key === "divane") return { what: "divane" };
  if (key === "biznese") return { what: "biznes" };
  if (key && isBusinessKind(key)) return { what: "biznes", businessKind: key };
  return null;
}

/** An answer given by hand. The kind of business came from a page, so choosing again drops it. */
export function answerTo(id: keyof OfferAnswers, value: string): OfferAnswers {
  return id === "what" ? { what: value as What, businessKind: undefined } : { [id]: value };
}

export interface OfferRequest {
  service: ServiceKey;
  answers: Answers;
  priorities: string[];
  timing: Timing;
}

/** Answers left over from another service (size of a flat, then sofas) are never sent. */
export function toRequest(a: OfferAnswers): OfferRequest {
  if (!a.what || !a.timing || firstOpenStep(a) < STEP_COUNT - 1) throw new Error("Unfinished offer answers");
  const timing = a.timing;

  if (a.what === "divane") {
    return { service: "divane", answers: { material: a.material! }, priorities: [quantityPriority[a.quantity!]], timing };
  }

  const areaM2 = a.areaM2!;
  const concern =
    // Sofas are never part of a cleaning price (CLAUDE.md, "Services & pricing").
    a.concern === "divanet" ? "Divanët dhe dyshekët, me ofertë më vete" : concernsFor(a.what).find((o) => o.value === a.concern)!.label;

  // Recorded as an answer too: windows then appear in the written scope, and no total goes out
  // while the sofas have no price.
  const extras: Answers = a.concern === "divanet" || a.concern === "xhamat" ? { extras: [a.concern] } : {};

  switch (a.what) {
    case "apartament-themel":
      return { service: "me-themel", answers: { propertyType: "apartament", areaM2, ...extras }, priorities: [concern], timing };
    case "shtepi-themel":
      return { service: "me-themel", answers: { propertyType: "shtepi", areaM2, ...extras }, priorities: [concern], timing };
    case "rregullt":
      return { service: "apartamente", answers: { propertyType: "e-papercaktuar", areaM2 }, priorities: ["Çdo javë ose muaj", concern], timing };
    case "biznes":
      return { service: "tjeter", answers: { description: businessDescription(a.businessKind), areaM2 }, priorities: [concern], timing };
    case "punime":
      return { service: "pas-ndertimit", answers: { propertyType: "e-papercaktuar", areaM2 }, priorities: [concern], timing };
  }
}

/** The service in the customer's words, for the thank-you page and the WhatsApp message. */
export function requestLabel(service: ServiceKey, a: Answers): string {
  if (service === "me-themel") {
    const type = services[service].questions.find((q) => q.id === "propertyType");
    const label = type?.type === "choice" ? type.options.find((o) => o.value === a.propertyType)?.label : undefined;
    if (label) return `${label}, me themel`;
  }
  // Only the sentences written above: a description typed in the long form can hold anything.
  if (service === "tjeter") {
    const own = [undefined, ...(Object.keys(businessKinds) as BusinessKind[])].map(businessDescription);
    if (own.includes(String(a.description))) return String(a.description);
  }
  return services[service].label;
}

export function summaryLabel(service: ServiceKey, a: Answers): string {
  const label = requestLabel(service, a);
  return typeof a.areaM2 === "number" ? `${label}, ${a.areaM2} m²` : label;
}
