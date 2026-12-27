import { describe, expect, it } from "vitest";
import { whatsappLink } from "@/lib/business";
import { waMessageFor, waOfferMessage } from "@/lib/whatsapp-messages";
import { serviceSlugs } from "@/lib/service-index";

describe("WhatsApp links", () => {
  it("point at the one business number and keep ë/ç intact", () => {
    for (const key of [...serviceSlugs, "biznese" as const, undefined]) {
      const url = new URL(whatsappLink(waMessageFor(key)));
      expect(url.origin + url.pathname).toBe("https://wa.me/355689007252");
      expect(url.searchParams.get("text")).toBe(waMessageFor(key));
    }
    expect(new URL(whatsappLink("Përshëndetje, çmimi?")).searchParams.get("text")).toBe("Përshëndetje, çmimi?");
  });

  it("the message after an offer request names what was asked and leaves out what is unknown", () => {
    expect(waOfferMessage({ serviceLabel: "Apartament, me themel", areaM2: 80, zone: "Tiranë" })).toBe(
      "Përshëndetje! Dërgova kërkesën në faqe: Apartament, me themel, 80 m², Tiranë. Po ju dërgoj një video.",
    );
    expect(waOfferMessage({ serviceLabel: "Larje divanesh dhe dyshekësh" })).toBe(
      "Përshëndetje! Dërgova kërkesën në faqe: Larje divanesh dhe dyshekësh. Po ju dërgoj një video.",
    );
    // Someone who already uploaded media is not made to announce a video.
    expect(waOfferMessage({ serviceLabel: "Larje divanesh dhe dyshekësh", video: false })).toBe(
      "Përshëndetje! Dërgova kërkesën në faqe: Larje divanesh dhe dyshekësh.",
    );
  });

  it("no preset promises photos", () => {
    for (const key of serviceSlugs) expect(waMessageFor(key)).not.toMatch(/foto/i);
  });
});
