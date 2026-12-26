import { photos, type PhotoAsset } from "./photos";
import { proofPairs, type ProofPair } from "./proof";
import type { PageKey } from "./service-index";
import type { ServicePageContent, ServiceSection } from "./services";

/** Heroes for pages whose content has none. The social preview keeps following the content
 *  (`cardImage` in lib/services.ts), so these change nothing in the metadata. */
const heroFallback: Partial<Record<PageKey, PhotoAsset>> = {
  divane: photos.armchairExtraction,
};

/** Before and after pairs per page. A page not listed shows its own photos and clips only. */
const pairIds: Partial<Record<PageKey, string[]>> = {
  "me-themel": ["dushi", "sifoni"],
  vila: ["vila"],
  zyra: ["zyra"],
  divane: ["divani-gri"],
  biznese: ["zyra"],
};

/** Hotels have no media of their own yet; this photo is captioned as what it is. */
const extraPhotos: Partial<Record<PageKey, PhotoAsset[]>> = { hotele: [photos.bedroom] };

export type ProofSection = Extract<ServiceSection, { kind: "photoStory" | "pair" | "media" }>;
export type IncludedSection = Exclude<ServiceSection, ProofSection>;

const isProof = (section: ServiceSection): section is ProofSection =>
  section.kind === "photoStory" || section.kind === "pair" || section.kind === "media";

/** Sorts a page's content into the parts every service page has, with no photo shown twice. */
export function serviceParts(page: ServicePageContent) {
  const pairs = (pairIds[page.key] ?? []).map((id) => proofPairs.find((pair) => pair.id === id)!);
  const hero = page.hero ?? heroFallback[page.key];
  // Without a hero photo the page opens with its first before and after.
  const heroPair: ProofPair | undefined = hero ? undefined : pairs[0];

  const proof = page.sections.filter(isProof).map((section): ProofSection =>
    section.kind === "media"
      ? { ...section, photos: section.photos?.filter((photo) => photo.src !== hero?.src) }
      : section,
  );
  return {
    hero,
    heroPair,
    included: page.sections.filter((section): section is IncludedSection => !isProof(section)),
    pairs: heroPair ? pairs.slice(1) : pairs,
    proof,
    extraPhotos: extraPhotos[page.key] ?? [],
  };
}
