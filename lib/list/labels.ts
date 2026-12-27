/** Where a person joined the list, in the owner's words. */
export const sourceLabels: Record<string, string> = { popup: "Dritarja e listës", footer: "Fundi i kryefaqes", oferta: "Formulari i ofertës" };

export const adLabel = (p: { utmSource: string | null; utmCampaign: string | null; utmContent: string | null }) =>
  [p.utmSource, p.utmCampaign, p.utmContent].filter(Boolean).join(" / ") || "Pa reklamë";
