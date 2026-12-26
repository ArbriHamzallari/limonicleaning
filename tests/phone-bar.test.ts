import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PhoneBarActions } from "@/components/MobileStickyCta";
import { showsPhoneBar } from "@/lib/phone-bar";
import { offerCtaLabel, offerHrefFor } from "@/lib/nav";

const idle = { typing: false, covered: false, popupOpen: false };

describe("phone bar visibility", () => {
  it.each(["/", "/sherbime", "/pastrim-zyrash-tirane", "/per-biznese", "/kontakt", "/privatesia"])(
    "shows on %s",
    (path) => expect(showsPhoneBar(path, idle)).toBe(true),
  );

  it.each(["/oferta", "/kerko-oferte", "/admin", "/admin/kerkesa/1", "/kerkesa/abc", "/flete-pune/abc"])(
    "hides on %s",
    (path) => expect(showsPhoneBar(path, idle)).toBe(false),
  );

  it("hides while typing, over a hero or form, and while the pop-up is open", () => {
    expect(showsPhoneBar("/", { ...idle, typing: true })).toBe(false);
    expect(showsPhoneBar("/", { ...idle, covered: true })).toBe(false);
    expect(showsPhoneBar("/", { ...idle, popupOpen: true })).toBe(false);
  });
});

describe("phone bar actions", () => {
  const html = renderToStaticMarkup(createElement(PhoneBarActions, { service: "zyra" }));

  it("has exactly two actions: the offer with the page's service, and WhatsApp", () => {
    const links = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1]);
    expect(links).toHaveLength(2);
    expect(links).toContain(offerHrefFor("zyra"));
    expect(links.some((href) => href.startsWith("https://wa.me/"))).toBe(true);
    expect(html).toContain(offerCtaLabel);
    expect(html).toContain("WhatsApp</a>");
  });
});
