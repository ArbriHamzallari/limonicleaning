// The zone a request comes from. The request keeps it only as text, at the start of `area`.
export const zoneLabels = { tirane: "Tiranë", kamez: "Kamëz", durres: "Durrës", tjeter: "Tjetër" } as const;
export type ZoneKey = keyof typeof zoneLabels;

export const areaText = (zone: ZoneKey, detail?: string) => [zoneLabels[zone], detail].filter(Boolean).join(", ");

/** The zone of a saved `area`, or undefined when it does not start with one. */
export function zoneOfArea(area: string | null): ZoneKey | undefined {
  const label = area?.split(", ")[0];
  return (Object.keys(zoneLabels) as ZoneKey[]).find((key) => zoneLabels[key] === label);
}
