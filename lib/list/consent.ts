// Shared by the forms (browser) and the server, so the sentence that is stored is the one that was shown.

/** The sentence next to the box, everywhere the box appears. The box is never ticked in advance. */
export const listConsentText = "Dua edhe këshilla dhe oferta me email. Çregjistrohem kur të dua.";

/** Where a person joined. "oferta" is set by the request API, never by the public list form. */
export const listFormSources = ["popup", "footer"] as const;
export type ListFormSource = (typeof listFormSources)[number];
export type ListSource = ListFormSource | "oferta";
