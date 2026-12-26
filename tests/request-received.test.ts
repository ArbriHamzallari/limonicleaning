import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RequestReceived } from "@/components/offer/RequestReceived";
import { estimateFor, outsideTiranaNote, type Answers, type ServiceKey } from "@/lib/booking/catalog";
import { deepCleanExampleTotal } from "@/lib/quote";

const price = (service: ServiceKey, answers: Answers) => estimateFor(service, answers, { outsideTirana: false });

function render(service: ServiceKey, answers: Answers, over: Partial<Parameters<typeof RequestReceived>[0]> = {}) {
  const html = renderToStaticMarkup(
    createElement(RequestReceived, { service, answers, area: "Tiranë", outsideTirana: false, price: price(service, answers), hasMedia: false, dateHeld: false, ...over }),
  );
  const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
  const message = decodeURIComponent(html.match(/wa\.me\/355689007252\?text=([^"&]+)/)![1]);
  return { html, text, message };
}

describe("the thank-you section of a new request", () => {
  const home = { propertyType: "apartament", areaM2: 80 };

  it("shows the starting price that belongs to a deep clean of a home", () => {
    const { text, message } = render("me-themel", home);
    expect(text).toContain("Faleminderit. E morëm kërkesën.");
    expect(text).toContain(`Apartament, me themel, 80 m² ${deepCleanExampleTotal} lekë të reja, çmim fillestar. Totali konfirmohet në ofertën me shkrim.`);
    expect(text).toContain("video të shkurtër të shtëpisë");
    expect(text).toContain("Kjo është kërkesë, jo rezervim. Data caktohet pasi ta pranoni ofertën.");
    expect(message).toBe("Përshëndetje! Dërgova kërkesën në faqe: Apartament, me themel, 80 m², Tiranë. Po ju dërgoj një video.");
  });

  it("says next to the price that transport outside Tirana is confirmed first", () => {
    expect(render("me-themel", home, { area: "Durrës", outsideTirana: true }).text).toContain(outsideTiranaNote);
    expect(render("me-themel", home).text).not.toContain(outsideTiranaNote);
  });

  it.each([
    ["apartamente", { propertyType: "e-papercaktuar", areaM2: 80 }, "të shtëpisë"],
    ["divane", {}, "të pjesëve që do të lahen"],
    ["zyra", { areaM2: 80 }, "të ambientit"],
    ["tjeter", { description: "Biznes, hotel ose pallat" }, "të ambientit"],
    ["me-themel", { propertyType: "apartament", areaM2: "nuk-e-di" }, "të shtëpisë"],
  ] as [ServiceKey, Answers, string][])("shows no number for %s", (service, answers, noun) => {
    const { text } = render(service, answers);
    expect(text).toContain("Çmimin e merrni në ofertën me shkrim.");
    expect(text).not.toMatch(/lekë|nuk-e-di|e-papercaktuar/);
    expect(text).toContain(noun);
  });

  it("puts nothing in the WhatsApp message that the person typed", () => {
    const { message } = render("tjeter", { description: "Pyesni Anën, 0690000000" }, { area: "Tjetër, Rruga e Anës 5" });
    expect(message).not.toMatch(/An|069|Rruga|Tjetër,/);
  });

  it("does not ask for a video as if none had arrived", () => {
    const { text, message } = render("me-themel", home, { hasMedia: true });
    expect(text).toContain("Fotot ose videot që ngarkuat na erdhën.");
    expect(text).not.toMatch(/Dërgoni videon|Bëni një video/);
    expect(message).toBe("Përshëndetje! Dërgova kërkesën në faqe: Apartament, me themel, 80 m², Tiranë.");
  });

  it("does not say a held date still has to be chosen", () => {
    const { text } = render("me-themel", home, { dateHeld: true });
    expect(text).not.toContain("Data caktohet");
    expect(text).toContain("Data konfirmohet pasi ta pranoni ofertën.");
  });
});
