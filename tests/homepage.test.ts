import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home, { metadata } from "@/app/page";
import { proofPairs } from "@/lib/proof";

const html = renderToStaticMarkup(createElement(Home));
const decoded = html.replaceAll("%2F", "/");

// The hero has no label of its own ("?"): its h1 names it.
const sectionOrder = [
  "?",
  "Limoni me pak fjalë",
  "puna-titulli",
  "para-pas-titulli",
  "cmimi-titulli",
  "sherbimet-titulli",
  "vleresime-titulli",
  "ekipi-titulli",
  "pyetje-titulli",
  "gati-titulli",
];

describe("homepage", () => {
  it("shows the agreed sections in the agreed order and nothing else", () => {
    const headings = [...html.matchAll(/<section[^>]*>/g)].map(
      ([tag]) => tag.match(/ aria-labelledby="([^"]*)"/)?.[1] ?? tag.match(/ aria-label="([^"]*)"/)?.[1] ?? "?",
    );
    expect(headings).toEqual(sectionOrder);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it("has no form: every page action opens the offer or WhatsApp", () => {
    expect(/<form|id="rezervo"/.test(html)).toBe(false);
  });

  it("shows the first four pairs and leaves the rest to /puna-jone", () => {
    const shown = proofPairs.filter((pair) => decoded.includes(pair.before.src)).map((pair) => pair.id);
    expect(shown).toEqual(proofPairs.slice(0, 4).map((pair) => pair.id));
    expect(proofPairs.length).toBeGreaterThan(4);
  });

  it("only points at photos and videos that exist", () => {
    const files = new Set([...decoded.matchAll(/\/(?:images|videos)\/[\w-]+\.(?:jpg|png|webp|mp4)/g)].map((m) => m[0]));
    expect(files.size).toBeGreaterThan(10);
    for (const file of files) {
      expect(existsSync(new URL(`../public${file}`, import.meta.url)), file).toBe(true);
    }
  });

  it("keeps its title", () => {
    expect(JSON.stringify(metadata.title)).toContain("Kompani pastrimi në Tiranë | Limoni Cleaning");
  });
});
