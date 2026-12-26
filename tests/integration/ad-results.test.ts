// The numbers of /admin/burimet against a real (local, throwaway) Postgres.
// Skipped when TEST_DATABASE_URL isn't set. Never point it at a real database: it TRUNCATEs.
import { afterAll, beforeEach, describe, expect, it } from "vitest";

const DB = process.env.TEST_DATABASE_URL;
if (DB) {
  if (!/127\.0\.0\.1|localhost/.test(DB)) throw new Error("TEST_DATABASE_URL must be a local database");
  Object.assign(process.env, { DATABASE_URL: DB, DATABASE_URL_UNPOOLED: DB });
}
const m = DB ? { prisma: (await import("@/lib/prisma")).prisma, sources: await import("@/lib/admin/sources") } : null;

const now = new Date("2026-12-26T15:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

describe.skipIf(!m)("results per ad", () => {
  // Vitest still collects a skipped suite, so don't touch the modules when they weren't loaded.
  const { prisma, sources } = m ?? ({} as NonNullable<typeof m>);
  let n = 0;
  const request = (over: object) =>
    prisma.serviceRequest.create({
      data: {
        service: "me-themel", catalogVersion: "test", answers: {}, name: "Test", phone: "+355690000001",
        publicTokenEnc: "x", publicTokenHash: `h${++n}`, area: "Tiranë", timing: "kete-muaj", createdAt: daysAgo(1), ...over,
      },
    });
  const signup = (over: object) =>
    prisma.subscriber.create({
      data: { email: `p${++n}@example.com`, source: "popup", tokenHash: `s${n}`, tokenEnc: "x", createdAt: daysAgo(1), ...over },
    });

  beforeEach(async () => {
    await prisma.$executeRawUnsafe('TRUNCATE "subscribers", "service_requests" CASCADE');
  });
  afterAll(() => prisma.$disconnect());

  it("counts requests, qualified ones, jobs and sign-ups per ad", async () => {
    await request({ utmContent: "ad-1" });
    await request({ utmContent: "ad-1", status: "CONFIRMED", area: "Durrës, Plazh" });
    await request({ utmContent: "ad-1", status: "COMPLETED", timing: "me-vone" });
    await request({ utmContent: "ad-1", area: "Tjetër, Vlorë" });
    await request({ timing: null });
    await signup({ utmContent: "ad-1" });
    await signup({ utmContent: "ad-2", source: "footer" });
    await signup({ utmContent: "ad-2", source: "oferta" });
    expect(await sources.adResults(7, now)).toEqual([
      { ad: "ad-1", requests: 4, qualified: 2, confirmed: 2, completed: 1, signups: 1 },
      { ad: null, requests: 1, qualified: 0, confirmed: 0, completed: 0, signups: 0 },
      { ad: "ad-2", requests: 0, qualified: 0, confirmed: 0, completed: 0, signups: 1 },
    ]);
  });

  it("keeps to the chosen period", async () => {
    await request({ utmContent: "ad-1" });
    await request({ utmContent: "ad-1", createdAt: daysAgo(10) });
    await request({ utmContent: "ad-1", createdAt: daysAgo(60) });
    await request({ utmContent: "ad-1", createdAt: daysAgo(100) });
    const counts = await Promise.all(sources.periods.map(async (d) => (await sources.adResults(d, now))[0].requests));
    expect(counts).toEqual([1, 2, 3]);
  });
});
