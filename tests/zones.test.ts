import { describe, expect, it } from "vitest";
import { areaText, zoneLabels, zoneOfArea, type ZoneKey } from "@/lib/booking/zones";

describe("zones", () => {
  it.each(Object.keys(zoneLabels) as ZoneKey[])("reads %s back from the saved text", (zone) => {
    expect(zoneOfArea(areaText(zone))).toBe(zone);
    expect(zoneOfArea(areaText(zone, "Rruga e Durrësit, 5"))).toBe(zone);
  });
  it("does not guess a zone from other text", () => {
    expect(zoneOfArea(null)).toBeUndefined();
    expect(zoneOfArea("Komuna e Parisit, Tiranë")).toBeUndefined();
  });
});
