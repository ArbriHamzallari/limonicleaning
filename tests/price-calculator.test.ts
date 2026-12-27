import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const visible = (html: string) => html.replace(/<[^>]+>/g, "");

async function renderCalculator() {
  const { PriceCalculator } = await import("@/components/home/PriceCalculator");
  return renderToStaticMarkup(createElement(PriceCalculator));
}

afterEach(() => {
  vi.doUnmock("@/lib/quote");
  vi.resetModules();
});

describe("price calculator", () => {
  it("starts at the example area and shows its starting price", async () => {
    const { DEEP_CLEAN_EXAMPLE_M2, DEEP_CLEAN_RATE_LEK, deepCleanExampleTotal } = await import("@/lib/quote");
    const text = visible(await renderCalculator());
    expect(text).toContain(`${DEEP_CLEAN_EXAMPLE_M2} m²`);
    expect(text).toContain(deepCleanExampleTotal);
    expect(text).toContain(`lekë të reja, nga ${DEEP_CLEAN_RATE_LEK} lekë/m²`);
    expect(text).toContain("Çmimi fillestar");
    expect(text).toContain("Totali konfirmohet në ofertën me shkrim.");
  });

  it("lets the visitor pick only areas that get an automatic price, in steps of 5", async () => {
    const { ESTIMATE_MIN_M2, ESTIMATE_MAX_M2 } = await import("@/lib/quote");
    const input = (await renderCalculator()).match(/<input[^>]*>/)?.[0] ?? "";
    expect(input).toContain('type="range"');
    expect(input).toContain(`min="${ESTIMATE_MIN_M2}"`);
    expect(input).toContain(`max="${ESTIMATE_MAX_M2}"`);
    expect(input).toContain('step="5"');
  });

  it("follows the rate in lib/quote.ts", async () => {
    const actual = await vi.importActual<typeof import("@/lib/quote")>("@/lib/quote");
    vi.resetModules();
    vi.doMock("@/lib/quote", () => ({
      ...actual,
      DEEP_CLEAN_RATE_LEK: 411,
      deepCleanEstimate: (input: Parameters<typeof actual.deepCleanEstimate>[0]) => {
        const estimate = actual.deepCleanEstimate(input);
        return estimate.kind === "indicative"
          ? { ...estimate, rateLek: 411, totalLek: estimate.sizeM2 * 411 }
          : estimate;
      },
    }));
    const text = visible(await renderCalculator());
    expect(text).toContain("nga 411 lekë/m²");
    expect(text).toContain(actual.formatLek(actual.DEEP_CLEAN_EXAMPLE_M2 * 411));
    expect(text).not.toContain(actual.deepCleanExampleTotal);
  });

  it("has no price typed in the component", () => {
    const source = readFileSync(new URL("../components/home/PriceCalculator.tsx", import.meta.url), "utf8");
    expect(source).not.toMatch(/\b300\b|24[.,\s]?000/);
  });
});
