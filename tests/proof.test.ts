import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BeforeAfterPair } from "@/components/home/BeforeAfterPair";
import { proofPairs } from "@/lib/proof";

const file = (src: string) => new URL(`../public${src}`, import.meta.url);

describe("before and after pairs", () => {
  it("ships two existing files, a title and two descriptions for every pair", () => {
    expect(proofPairs.length).toBeGreaterThan(0);
    for (const pair of proofPairs) {
      expect(pair.title.trim()).not.toBe("");
      expect(pair.before.src).not.toBe(pair.after.src);
      for (const photo of [pair.before, pair.after]) {
        expect(existsSync(file(photo.src)), photo.src).toBe(true);
        expect(photo.alt.trim()).not.toBe("");
      }
    }
  });

  it("starts with the four homepage pairs in order, and has the grey sofa", () => {
    const titles = proofPairs.map((pair) => pair.title);
    expect(titles.slice(0, 4)).toEqual(["Dushi i një banje", "Zyrë e re", "Vilë pas punimeve", "Sifoni i banjës"]);
    expect(titles).toContain("Shenja stilolapsi në divan");
  });

  // Dropped by Arbri on 26 Dec 2026: the later photo still shows two stains.
  it("does not contain the brown sofa pair", () => {
    const source = readFileSync(new URL("../lib/proof.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/divan-kafe/);
  });

  it("labels each half on the picture", () => {
    const html = renderToStaticMarkup(createElement(BeforeAfterPair, { pair: proofPairs[0] }));
    expect(html).toContain(">Para<");
    expect(html).toContain(">Pas<");
    expect(html).toContain(proofPairs[0].title);
  });
});
