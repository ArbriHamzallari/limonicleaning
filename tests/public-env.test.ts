import { afterEach, describe, expect, it, vi } from "vitest";

// Every value in the `env` block of next.config.ts is written into the browser bundle. toStrictEqual,
// because toEqual would accept an extra key that is not set on this machine.
async function publicEnv() {
  vi.resetModules();
  return (await import("../next.config")).default.env;
}

afterEach(() => vi.unstubAllEnvs());

describe("values next.config.ts passes to the browser", () => {
  it("passes the two public measurement IDs and nothing else", async () => {
    vi.stubEnv("GA_MEASUREMENT_ID", "G-TEST123456");
    vi.stubEnv("META_PIXEL_ID", "1234567890");
    expect(await publicEnv()).toStrictEqual({ GA_MEASUREMENT_ID: "G-TEST123456", META_PIXEL_ID: "1234567890" });
  });

  it("passes empty values when the IDs are not set", async () => {
    vi.stubEnv("GA_MEASUREMENT_ID", undefined);
    vi.stubEnv("META_PIXEL_ID", undefined);
    expect(await publicEnv()).toStrictEqual({ GA_MEASUREMENT_ID: "", META_PIXEL_ID: "" });
  });
});
