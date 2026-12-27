// What each ad brought, for /admin/burimet. Every caller checks requireAdmin() first.
import { zoneOfArea } from "../booking/zones";
import { isQualified, type Timing } from "../offer/questions";
import { prisma } from "../prisma";

export const periods = [7, 30, 90] as const;
export type Period = (typeof periods)[number];

export interface AdRow {
  /** `utm_content` of the ad link, or null for people who came without one. */
  ad: string | null;
  requests: number;
  qualified: number;
  /** Agreed jobs, the completed ones included. */
  confirmed: number;
  completed: number;
  signups: number;
}

/** One row per ad, the one with the most requests first. A period counts what was sent in it. */
export async function adResults(days: Period, now = new Date()): Promise<AdRow[]> {
  const createdAt = { gte: new Date(now.getTime() - days * 24 * 60 * 60 * 1000), lte: now };
  const [requests, signups] = await Promise.all([
    prisma.serviceRequest.findMany({
      where: { createdAt },
      select: { utmContent: true, status: true, timing: true, area: true },
    }),
    // "oferta" is a box ticked in the offer form: those people did not ask for the list.
    prisma.subscriber.groupBy({
      by: ["utmContent"],
      where: { createdAt, source: { not: "oferta" } },
      _count: { _all: true },
    }),
  ]);

  const rows = new Map<string | null, AdRow>();
  const rowOf = (ad: string | null) => {
    const row = rows.get(ad) ?? { ad, requests: 0, qualified: 0, confirmed: 0, completed: 0, signups: 0 };
    rows.set(ad, row);
    return row;
  };
  for (const r of requests) {
    const row = rowOf(r.utmContent);
    row.requests += 1;
    if (isQualified({ timing: (r.timing ?? undefined) as Timing | undefined, zone: zoneOfArea(r.area) })) row.qualified += 1;
    if (r.status === "CONFIRMED" || r.status === "COMPLETED") row.confirmed += 1;
    if (r.status === "COMPLETED") row.completed += 1;
  }
  for (const s of signups) rowOf(s.utmContent).signups += s._count._all;
  return [...rows.values()].sort((a, b) => b.requests - a.requests || b.signups - a.signups);
}
