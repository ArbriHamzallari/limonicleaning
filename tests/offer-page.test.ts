import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OfertaPage from "@/app/oferta/page";
import KontaktPage from "@/app/kontakt/page";
import sitemap from "@/app/sitemap";
import { Header } from "@/components/Header";
import { offerCtaLabel, offerHref } from "@/lib/nav";
import { whatOptions } from "@/lib/offer/questions";
import { siteUrl } from "@/lib/seo";

const nav = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.path }));

const visible = (html: string) => html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("/oferta", () => {
  const html = renderToStaticMarkup(createElement(OfertaPage));

  it("opens with the first question and one heading", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(visible(html)).toContain("Çfarë doni të pastrojmë?");
    for (const o of whatOptions) expect(visible(html)).toContain(o.label);
  });

  it("asks for no personal detail before the last step", () => {
    expect(html).not.toMatch(/type="(tel|email)"/);
  });

  it("shows the real work and the reviews below the first question", () => {
    expect(html).toContain("vleresime-titulli");
    expect(html.indexOf("vleresime-titulli")).toBeGreaterThan(html.indexOf("<h1"));
  });

  it("shows the Google rating once, in the first screen", () => {
    expect(html.match(/nga 5<\/strong>/g)).toHaveLength(1);
    expect(html.indexOf("nga 5</strong>")).toBeLessThan(html.indexOf("vleresime-titulli"));
  });

  it("is in the sitemap and is where the main button leads", () => {
    expect(sitemap().map((r) => r.url)).toContain(`${siteUrl}${offerHref}`);
    expect(offerHref).toBe("/oferta");
  });
});

describe("the header on an offer page", () => {
  beforeEach(() => void (nav.path = "/"));
  const header = () => renderToStaticMarkup(createElement(Header));

  it.each(["/oferta", "/kerko-oferte"])("has no second offer button on %s", (path) => {
    nav.path = path;
    expect(header()).not.toContain(offerCtaLabel);
  });

  it("is only the logo and the phone on /oferta", () => {
    nav.path = "/oferta";
    expect(visible(header())).toContain("Na telefononi");
    expect(header()).toContain('href="tel:');
    expect(header()).not.toContain("<nav");
    expect(header()).not.toContain("Hapni menynë");
    nav.path = "/kerko-oferte";
    expect(header()).toContain("Hapni menynë");
  });

  it("has it everywhere else", () => {
    nav.path = "/kontakt";
    expect(header()).toContain(offerCtaLabel);
  });
});

it("the long form stays reachable from /kontakt", () => {
  expect(renderToStaticMarkup(createElement(KontaktPage))).toContain('href="/kerko-oferte"');
});
