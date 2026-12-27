import type { PageKey } from "./service-index";

// One prefilled message per page, gender-neutral so it reads naturally whoever sends it.
// This is the only source of WhatsApp wording on the site: don't add other presets.
const messages: Record<PageKey, string> = {
  apartamente:
    "Përshëndetje! Më intereson pastrimi i apartamentit/shtëpisë. A mund të më jepni një ofertë?",
  airbnb: "Përshëndetje! Më intereson pastrimi për Airbnb. A mund të flasim për pronën?",
  zyra: "Përshëndetje! Më intereson pastrimi i zyrës. A mund të më jepni një ofertë?",
  vila: "Përshëndetje! Më intereson pastrimi i vilës. A mund të më jepni një ofertë?",
  "me-themel":
    "Përshëndetje! Më intereson pastrimi me themel i banesës. A mund të më jepni një vlerësim?",
  "pas-ndertimit":
    "Përshëndetje! Më duhet pastrim pas ndërtimit/rinovimit. A mund të më jepni një ofertë?",
  hotele: "Përshëndetje! Më intereson pastrimi për hotelin. A mund të flasim?",
  ambiente:
    "Përshëndetje! Dua një ofertë për pastrimin e shkallëve dhe të ambienteve të përbashkëta të një pallati.",
  divane: "Përshëndetje! Dua një ofertë për larjen e divanit ose të dyshekut.",
  biznese: "Përshëndetje! Dua një ofertë për pastrimin e një ambienti biznesi. A mund të flasim?",
};

const defaultMessage = "Përshëndetje! Do të doja një ofertë për pastrim.";

/** Homepage closer: a fill-in message, because that's exactly what we ask people to send. */
export const waQuoteTemplate =
  "Përshëndetje! Dua një ofertë për pastrim.\nZona: \nMadhësia (m²): \nLloji i pastrimit: \nNjë herë apo rregullisht: ";

export function waMessageFor(page?: PageKey): string {
  return page ? messages[page] : defaultMessage;
}

/** When the list form can't save an address: ask for the list by hand. */
export const waListMessage = "Përshëndetje! Dua listën falas të vendeve që harrohen kur pastroj shtëpinë.";

/** After /oferta: names what was asked so the video finds its request. Never a name, phone or link token. */
export function waOfferMessage(o: { serviceLabel: string; areaM2?: number; zone?: string; video?: boolean }): string {
  const parts = [o.serviceLabel, o.areaM2 ? `${o.areaM2} m²` : undefined, o.zone].filter(Boolean);
  return `Përshëndetje! Dërgova kërkesën në faqe: ${parts.join(", ")}.${o.video === false ? "" : " Po ju dërgoj një video."}`;
}
