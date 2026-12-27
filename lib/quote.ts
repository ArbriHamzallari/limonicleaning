// Starting price for ONE case only: deep cleaning ("pastrim me themel") of a home (apartment,
// house or villa), occupied or empty, from 300 lekë të reja per m² (Arbri, 23 Dec 2026;
// before that 250, apartments only). Every other service is priced by quote and gets no
// number here. No other rate lives in this public repo.
//
// The result is never a total: condition, post-construction residues and travel outside
// Tirana are confirmed in the written offer, and sofas, mattresses and carpets are add-ons
// with their own price.

export const DEEP_CLEAN_RATE_LEK = 300;

/** Home types the starting price applies to. */
const PRICED_PROPERTY_TYPES = ["apartament", "shtepi", "vile"];

export function isPricedHome(propertyType: string | null | undefined): boolean {
  return !!propertyType && PRICED_PROPERTY_TYPES.includes(propertyType);
}

/** Example used on the site and in the founder script: 80 m² × 300 = 24.000. */
export const DEEP_CLEAN_EXAMPLE_M2 = 80;

/** Areas outside this range get no automatic number: they need a conversation. */
export const ESTIMATE_MIN_M2 = 20;
export const ESTIMATE_MAX_M2 = 400;

export type PropertyCondition = "banohet" | "bosh" | "pas-punimeve";

export type Estimate =
  | { kind: "indicative"; sizeM2: number; rateLek: number; totalLek: number }
  /** Post-construction work, a property that isn't a home, or another service: no number. */
  | { kind: "assessment"; reason: "pas-punimeve" | "property" | "service" }
  /** The property type isn't chosen yet: the rate only applies to homes. */
  | { kind: "needs-type" }
  /** Area missing, unknown or outside the range we price automatically. */
  | { kind: "needs-size"; reason: "missing" | "unknown" | "out-of-range" };

/** "24.000": Albanian grouping with a dot, as written in the founder script. */
export function formatLek(amount: number): string {
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function deepCleanEstimate(input: {
  service: string | undefined;
  sizeM2: number | null | undefined;
  sizeUnknown?: boolean;
  condition?: string | null;
  propertyType?: string | null;
}): Estimate {
  if (input.service !== "me-themel") return { kind: "assessment", reason: "service" };
  if (input.condition === "pas-punimeve") return { kind: "assessment", reason: "pas-punimeve" };
  if (!input.propertyType) return { kind: "needs-type" };
  if (!isPricedHome(input.propertyType)) return { kind: "assessment", reason: "property" };
  if (input.sizeUnknown) return { kind: "needs-size", reason: "unknown" };
  const size = input.sizeM2;
  if (size == null || !Number.isFinite(size) || size <= 0) return { kind: "needs-size", reason: "missing" };
  if (size < ESTIMATE_MIN_M2 || size > ESTIMATE_MAX_M2) return { kind: "needs-size", reason: "out-of-range" };
  return { kind: "indicative", sizeM2: size, rateLek: DEEP_CLEAN_RATE_LEK, totalLek: size * DEEP_CLEAN_RATE_LEK };
}

/** "24.000": the total of the example. */
export const deepCleanExampleTotal = formatLek(DEEP_CLEAN_EXAMPLE_M2 * DEEP_CLEAN_RATE_LEK);

/** The one sentence the site uses to explain the example. */
export const deepCleanExampleLine = `${DEEP_CLEAN_EXAMPLE_M2} m² × ${DEEP_CLEAN_RATE_LEK} = ${deepCleanExampleTotal} lekë të reja`;

/** 1 lek i ri = 10 lekë të vjetra. */
export const deepCleanRateUnits = `${DEEP_CLEAN_RATE_LEK} lekë të reja janë ${formatLek(DEEP_CLEAN_RATE_LEK * 10)} lekë të vjetra`;
export const deepCleanExampleUnits = `${deepCleanExampleTotal} lekë të reja janë ${formatLek(
  DEEP_CLEAN_EXAMPLE_M2 * DEEP_CLEAN_RATE_LEK * 10,
)} lekë të vjetra`;
