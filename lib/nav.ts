import { businessPath, serviceIndex, serviceSlugs, type PageKey } from "./service-index";

/**
 * The main button's label and target. Set here and nowhere else.
 * The target moves to /oferta when that page exists (prompts/09-premium-funnel.md, Task 4).
 */
export const offerCtaLabel = "Merrni ofertë të personalizuar";
/** The longer form, in the hero and the closing section of the homepage. */
export const offerCtaLongLabel = "Merrni ofertë të personalizuar për pastrimin e shtëpisë suaj";
export const offerHref = "/kerko-oferte";
/** The main button's link from a page about one service: the form opens with that service chosen. */
export const offerHrefFor = (service?: PageKey | null) => (service ? `${offerHref}?sherbimi=${service}` : offerHref);
/** Short form for the phone bar, where the full label does not fit. */
export const offerCtaShortLabel = "Merrni ofertë";
export const businessCtaLabel = "Merrni ofertë për biznesin tuaj";

// Header links, on every width. The phone number and the main button sit beside them.
export const mainNav = [
  { label: "Puna jonë", href: "/puna-jone" },
  { label: "Çmimi", href: "/pastrim-me-themel-tirane#cmimi" },
  { label: "Shërbimet", href: "/sherbime" },
  { label: "Ekipi", href: "/rreth-nesh" },
] as const;

/** Extra links in the phone menu, after mainNav. */
export const mobileMenuExtraLinks = [
  { label: "Për biznese", href: businessPath },
  { label: "Pyetje të shpeshta", href: "/faq" },
  { label: "Kontakt", href: "/kontakt" },
] as const;

export const footerServiceLinks = serviceSlugs.map((slug) => ({
  label: serviceIndex[slug].navLabel,
  href: serviceIndex[slug].path,
}));

export const footerCompanyLinks = [
  { label: "Për biznese", href: businessPath },
  { label: "Rreth nesh", href: "/rreth-nesh" },
  { label: "Puna jonë", href: "/puna-jone" },
  { label: "Pyetje të shpeshta", href: "/faq" },
  { label: "Kontakt", href: "/kontakt" },
  { label: offerCtaLabel, href: offerHref },
] as const;

export const footerLegalLinks = [
  { label: "Politika e privatësisë", href: "/privatesia" },
  { label: "Kushtet e shërbimit", href: "/kushtet" },
] as const;
