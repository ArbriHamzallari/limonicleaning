// End-to-end booking workflow against a real (local, throwaway) Postgres and a fake Google
// Calendar. Run with:  TEST_DATABASE_URL=postgresql://… npm run test:integration
// Skipped when TEST_DATABASE_URL isn't set. Never point it at a real database: it TRUNCATEs.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startFakeGoogle } from "./fake-google";

// Owner emails are counted here and never leave the machine.
const sendEmail = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendEmail };
  },
}));

const DB = process.env.TEST_DATABASE_URL;
const google = DB ? await startFakeGoogle() : null;

if (DB && google) {
  if (!/127\.0\.0\.1|localhost/.test(DB)) throw new Error("TEST_DATABASE_URL must be a local database");
  Object.assign(process.env, {
    DATABASE_URL: DB,
    DATABASE_URL_UNPOOLED: DB,
    GOOGLE_API_BASE: google.base,
    GOOGLE_TOKEN_URL: `${google.base}/token`,
    GOOGLE_SERVICE_ACCOUNT_EMAIL: "test@example.iam.gserviceaccount.com",
    GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: google.privateKeyPem,
    GOOGLE_CALENDAR_ID: "test-calendar",
    MEDIA_STORAGE: "local",
    MEDIA_LOCAL_DIR: mkdtempSync(join(tmpdir(), "limoni-media-")),
    BOOKING_SETTINGS: JSON.stringify({
      liveHolds: true,
      startTimes: ["08:00", "13:00"],
      dayEndsAt: "18:00",
      bufferMinutes: 60,
      crews: 1,
      minLeadHours: 24,
      horizonDays: 30,
      services: { "me-themel": { durationMinutes: 240, crewsNeeded: 1 } },
    }),
  });
}

const m = DB
  ? {
      prisma: (await import("@/lib/prisma")).prisma,
      req: await import("@/lib/booking/requests"),
      sync: await import("@/lib/booking/calendar-sync"),
      maint: await import("@/lib/booking/maintenance"),
      time: await import("@/lib/booking/time"),
      gcal: await import("@/lib/booking/google-calendar"),
      mediaInit: await import("@/app/api/kerkesa/media/route"),
      mediaOne: await import("@/app/api/kerkesa/media/[id]/route"),
      customerMedia: await import("@/app/kerkesa/[token]/media/[id]/route"),
      notify: await import("@/lib/booking/notify-owner"),
      statusPage: (await import("@/app/kerkesa/[token]/page")).default,
      html: (await import("react-dom/server")).renderToStaticMarkup,
    }
  : null;

describe.skipIf(!DB)("booking workflow (local Postgres + fake Google Calendar)", () => {
  // Vitest still collects a skipped suite, so don't touch the modules when they weren't loaded.
  const { prisma, req, sync, maint, time, gcal } = m ?? ({} as NonNullable<typeof m>);
  const day = time ? time.addDays(time.tzDate(new Date()), 3) : "";
  const base = (over: Partial<Parameters<typeof req.submitRequest>[0]> = {}): Parameters<typeof req.submitRequest>[0] => ({
    service: "me-themel",
    answers: { propertyType: "apartament", areaM2: 80 },
    priorities: ["Kuzhina"],
    name: "Klient Test",
    phone: "+355690000001",
    channel: "WHATSAPP",
    area: "Tiranë, Komuna e Parisit",
    outsideTirana: false,
    mediaIds: [],
    slot: { date: day, time: "08:00" },
    pagePath: "/kerko-oferte",
    ...over,
  });
  const ours = () => [...google!.events.values()].filter((e) => e.extendedProperties?.private?.limoniRequestId);

  beforeAll(async () => {
    await prisma.$executeRawUnsafe(`TRUNCATE "service_requests", "proposals", "request_media", "slot_reservations", "request_events" CASCADE`);
  });
  beforeEach(async () => {
    await prisma.$executeRawUnsafe(`TRUNCATE "service_requests", "proposals", "request_media", "slot_reservations", "request_events" CASCADE`);
    google!.events.clear();
    Object.assign(google!.fail, { list: 0, write: 0, token: 0 });
    gcal.resetCalendarTokenCache();
  });
  afterAll(async () => {
    await prisma.$disconnect();
    await google!.close();
  });

  it("holds a slot, snapshots estimate + checklist, and creates ONE private calendar block without personal data", async () => {
    const r = await req.submitRequest(
      base({ clientRequestId: "dup-test-0001", answers: { propertyType: "apartament", areaM2: 80, sofas: 1, mattresses: 2 } }),
    );
    expect(r).toMatchObject({ ok: true, held: true });
    if (!r.ok) return;
    const row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId }, include: { proposals: true, reservations: true } });
    expect(row.dateMode).toBe("HELD");
    expect(row.reservations).toHaveLength(1);
    expect(row.calendarSync).toBe("SYNCED");
    const snap = row.proposals[0].snapshot as unknown as import("@/lib/booking/requests").ProposalSnapshot;
    expect(snap.price).toMatchObject({ kind: "indicative", amountLek: 24000 });
    expect(snap.checklist.included.join(" ")).not.toMatch(/dyshek|divan/i);
    expect(snap.checklist.clarify).toContain("Shërbim shtesë, me çmim të veçantë në ofertë: larja e dyshekëve (2 dyshekë)");
    expect(snap.catalogVersion).toBeTruthy();
    expect(ours()).toHaveLength(1);
    const ev = ours()[0];
    expect(ev.summary).toBe("Në shqyrtim (pa konfirmuar): Pastrim me themel");
    expect(ev.visibility).toBe("private");
    expect(ev.attendees).toBeUndefined(); // no invitation to anyone
    expect(JSON.stringify(ev)).not.toMatch(/Klient Test|355690000001|Komuna/);
    expect(new Date(ev.start.dateTime!).toISOString()).toBe(time.zonedToUtc(day, "08:00").toISOString());

    // Same clientRequestId again (double tap / retry): same request, no second block.
    const again = await req.submitRequest(base({ clientRequestId: "dup-test-0001" }));
    expect(again).toMatchObject({ ok: true, duplicate: true, requestId: r.requestId, token: r.token });
    expect(await prisma.serviceRequest.count()).toBe(1);
    expect(ours()).toHaveLength(1);
  });

  it("two simultaneous requests for the last crew: exactly one gets the hold", async () => {
    const [a, b] = await Promise.all([req.submitRequest(base({ phone: "+355690000011" })), req.submitRequest(base({ phone: "+355690000012" }))]);
    const results = [a, b];
    expect(results.filter((x) => x.ok)).toHaveLength(1);
    expect(results.filter((x) => !x.ok && x.code === "slot-taken")).toHaveLength(1);
    expect(await prisma.slotReservation.count({ where: { status: { not: "released" } } })).toBe(1);
    expect(await prisma.serviceRequest.count()).toBe(1); // the loser's transaction rolled back entirely
  });

  it("a busy appointment typed into Google blocks the slot", async () => {
    google!.addManual(time.zonedToUtc(day, "09:00"), time.zonedToUtc(day, "10:00"));
    const r = await req.submitRequest(base());
    expect(r).toMatchObject({ ok: false, code: "slot-taken" });
  });

  it("Google unavailable at submit: honest preferred date, no hold, no event", async () => {
    google!.fail.list = 1;
    const r = await req.submitRequest(base());
    expect(r).toMatchObject({ ok: true, held: false });
    if (!r.ok) return;
    const row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId }, include: { reservations: true } });
    expect(row.dateMode).toBe("PREFERRED");
    expect(row.preferredDate).toBe(day);
    expect(row.dateNote).toMatch(/nuk u kontrollua/);
    expect(row.reservations).toHaveLength(0);
    expect(ours()).toHaveLength(0);
  });

  it("calendar write fails after the hold: hold kept, owner sees FAILED, maintenance retries without duplicates", async () => {
    google!.fail.write = 1;
    const r = await req.submitRequest(base());
    expect(r).toMatchObject({ ok: true, held: true });
    if (!r.ok) return;
    let row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId } });
    expect(row.calendarSync).toBe("FAILED");
    expect(row.calendarSyncError).toContain("503");
    expect(await prisma.slotReservation.count({ where: { requestId: r.requestId, status: "held" } })).toBe(1);
    google!.fail.write = 0;
    await maint.runMaintenance();
    await maint.runMaintenance(); // twice: still one event
    row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId } });
    expect(row.calendarSync).toBe("SYNCED");
    expect(ours()).toHaveLength(1);
  });

  it("owner approves the original: CONFIRMED, the SAME event is updated, job sheet link exists", async () => {
    const r = await req.submitRequest(base());
    if (!r.ok) throw new Error("submit failed");
    const eventId = ours()[0].id;
    await expect(req.approveOriginal(r.requestId, "arbri", {})).rejects.toThrow(/vendndodhjen/); // feasibility first
    await req.setFeasibility(r.requestId, "arbri", true);
    await req.approveOriginal(r.requestId, "arbri", {});
    const row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId }, include: { reservations: true, proposals: true, events: true } });
    expect(row.status).toBe("CONFIRMED");
    expect(row.reservations[0].status).toBe("confirmed");
    expect(row.proposals[0]).toMatchObject({ status: "ACCEPTED", respondedBy: "arbri" });
    expect(row.jobSheetTokenHash).toBeTruthy();
    expect(row.events.find((e) => e.action === "approved")?.actor).toBe("arbri");
    expect(ours()).toHaveLength(1);
    expect(ours()[0]).toMatchObject({ id: eventId, summary: "Konfirmuar: Pastrim me themel" });
  });

  it("requested add-ons need a price before the customer can agree a total", async () => {
    const r = await req.submitRequest(base({ answers: { propertyType: "apartament", areaM2: 80, sofas: 1 } }));
    if (!r.ok) throw new Error("submit failed");
    await req.setFeasibility(r.requestId, "arbri", true);
    await expect(req.approveOriginal(r.requestId, "arbri", {})).rejects.toThrow(/shërbime shtesë/);
    const row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId }, include: { proposals: true } });
    expect(row.status).toBe("PENDING_REVIEW");
    expect(row.proposals[0].status).toBe("PROPOSED");

    // The revise form sent as prefilled: the starting price with the sofa still marked as separate.
    const { checklist } = row.proposals[0].snapshot as unknown as { checklist: { included: string[]; excluded: string[]; clarify: string[] } };
    const prefilled = { priceLek: 24000, included: checklist.included, excluded: checklist.excluded, clarify: checklist.clarify };
    await expect(req.sendRevision(r.requestId, "arbri", prefilled)).rejects.toThrow(/ende pa çmim/);
    expect(await prisma.proposal.count({ where: { requestId: r.requestId } })).toBe(1);

    await req.sendRevision(r.requestId, "arbri", {
      priceLek: 27000,
      included: [...checklist.included, "Larja e divanit (1 copë)"],
      excluded: checklist.excluded,
      clarify: checklist.clarify.filter((l) => !l.startsWith("Shërbim shtesë")),
    });
    const revised = await prisma.proposal.findFirstOrThrow({ where: { requestId: r.requestId, version: 2 } });
    await req.customerAccept(r.token, revised.id);
    const agreed = await prisma.proposal.findUniqueOrThrow({ where: { id: revised.id } });
    expect(agreed.status).toBe("ACCEPTED");
    expect(agreed.snapshot).toMatchObject({ price: { kind: "proposed-total", amountLek: 27000 } });
    expect((agreed.snapshot as unknown as { checklist: { included: string[] } }).checklist.included).toContain("Larja e divanit (1 copë)");
  });

  it("re-checks conflicts before approval: a new manual appointment blocks it unless overridden", async () => {
    const r = await req.submitRequest(base());
    if (!r.ok) throw new Error("submit failed");
    await req.setFeasibility(r.requestId, "arbri", true);
    google!.addManual(time.zonedToUtc(day, "10:00"), time.zonedToUtc(day, "11:00"));
    await expect(req.approveOriginal(r.requestId, "arbri", {})).rejects.toThrow(/Google Calendar/);
    await req.approveOriginal(r.requestId, "arbri", { override: true });
    const ev = await prisma.requestEvent.findFirstOrThrow({ where: { requestId: r.requestId, action: "approved" } });
    expect(ev.detail).toMatchObject({ override: true });
  });

  it("revised proposal needs the customer's acceptance; versions are kept", async () => {
    const r = await req.submitRequest(base());
    if (!r.ok) throw new Error("submit failed");
    const newDay = time.addDays(day, 2);
    await req.sendRevision(r.requestId, "arbri", {
      priceLek: 24000,
      included: ["Kuzhina", "Banja", "Divani 1 copë", "Dyshekë 2 copë"],
      excluded: ["Larja e rrobave"],
      clarify: [],
      date: newDay,
      time: "13:00",
      durationMinutes: 300,
      message: "Pas fotove, banja kërkon më shumë punë.",
    });
    let row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId }, include: { proposals: { orderBy: { version: "asc" } }, reservations: { where: { status: { not: "released" } } } } });
    expect(row.status).toBe("AWAITING_CUSTOMER");
    expect(row.proposals.map((p) => [p.version, p.kind, p.status, p.createdBy])).toEqual([
      [1, "submitted", "SUPERSEDED", "klienti"],
      [2, "revised", "PROPOSED", "arbri"],
    ]);
    expect(row.reservations[0].startsAt.toISOString()).toBe(time.zonedToUtc(newDay, "13:00").toISOString());
    expect(ours()).toHaveLength(1);
    expect(ours()[0].summary).toMatch(/Në pritje të klientit/);

    await expect(req.customerAccept("wrong-token-wrong-token-wrong-token-wrong-t", row.proposals[1].id)).rejects.toThrow();
    await req.customerAccept(r.token, row.proposals[1].id);
    row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId }, include: { proposals: { orderBy: { version: "asc" } }, reservations: { where: { status: { not: "released" } } } } });
    expect(row.status).toBe("CONFIRMED");
    expect(row.proposals[1]).toMatchObject({ status: "ACCEPTED", respondedBy: "klienti" });
    expect((row.proposals[0].snapshot as { price: { amountLek: number } }).price.amountLek).toBe(24000); // original kept
    expect(row.reservations[0].status).toBe("confirmed");
    expect(ours()[0].summary).toBe("Konfirmuar: Pastrim me themel");
  });

  it("customer declines a revised proposal: hold released, block removed, slot free again", async () => {
    const r = await req.submitRequest(base());
    if (!r.ok) throw new Error("submit failed");
    await req.sendRevision(r.requestId, "arbri", { priceLek: 30000, included: ["Kuzhina"], excluded: [], clarify: [] });
    const p = await prisma.proposal.findFirstOrThrow({ where: { requestId: r.requestId, version: 2 } });
    await req.customerDecline(r.token, p.id, "Shtrenjtë");
    expect((await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId } })).status).toBe("DECLINED");
    expect(await prisma.slotReservation.count({ where: { requestId: r.requestId, status: { not: "released" } } })).toBe(0);
    expect(ours()).toHaveLength(0);
    expect(await req.submitRequest(base({ phone: "+355690000099" }))).toMatchObject({ ok: true, held: true });
  });

  it("customer cancels; owner can decline; both release the slot", async () => {
    const a = await req.submitRequest(base());
    if (!a.ok) throw new Error();
    await req.customerCancel(a.token);
    expect(ours()).toHaveLength(0);
    const b = await req.submitRequest(base());
    if (!b.ok) throw new Error();
    await req.closeRequest(b.requestId, "arbri", "DECLINED", "Zona shumë larg");
    expect(await prisma.slotReservation.count({ where: { status: { not: "released" } } })).toBe(0);
    expect(ours()).toHaveLength(0);
  });

  it("manual deletion of our block in Google is flagged, not applied to the booking; re-sync restores it", async () => {
    const r = await req.submitRequest(base());
    if (!r.ok) throw new Error();
    google!.events.delete(ours()[0].id);
    expect(await sync.checkDrift(r.requestId)).toBe("drift");
    const row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId }, include: { reservations: { where: { status: "held" } } } });
    expect(row).toMatchObject({ calendarSync: "DRIFT", status: "PENDING_REVIEW" });
    expect(row.reservations).toHaveLength(1);
    await sync.syncCalendar(r.requestId);
    expect(ours()).toHaveLength(1);
  });

  /** Moves a request, its reservations and its offers 72 hours into the past. */
  const ageHold = async (id: string) => {
    const createdAt = new Date(Date.now() - 72 * 3600000);
    await prisma.serviceRequest.update({ where: { id }, data: { createdAt } });
    await prisma.slotReservation.updateMany({ where: { requestId: id }, data: { createdAt } });
    await prisma.proposal.updateMany({ where: { requestId: id }, data: { createdAt } });
  };

  it("hold expiry runs only when the owner sets holdHours", async () => {
    const r = await req.submitRequest(base());
    if (!r.ok) throw new Error();
    await ageHold(r.requestId);
    await maint.runMaintenance();
    expect(await prisma.slotReservation.count({ where: { status: "held" } })).toBe(1); // no policy: never auto-released
    const saved = process.env.BOOKING_SETTINGS!;
    process.env.BOOKING_SETTINGS = JSON.stringify({ ...JSON.parse(saved), holdHours: 48 });
    const summary = await maint.runMaintenance();
    process.env.BOOKING_SETTINGS = saved;
    expect(summary.expired).toBe(1);
    const row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId } });
    expect(row).toMatchObject({ dateMode: "PREFERRED", preferredDate: day, status: "PENDING_REVIEW" });
    expect(ours()).toHaveLength(0);
  });

  describe("a calendar sync that fails, or cannot record its failure", () => {
    const dbError = () => new Error("connection lost near +355690000001 Klient Test");
    // Only the sync's own writes, which set calendarSync outside a transaction.
    const failWrites = () => {
      const real = prisma.serviceRequest.update.bind(prisma.serviceRequest);
      vi.spyOn(prisma.serviceRequest, "update").mockImplementation(((args: Parameters<typeof real>[0]) =>
        "calendarSync" in args.data ? Promise.reject(dbError()) : real(args)) as never);
      const realMany = prisma.serviceRequest.updateMany.bind(prisma.serviceRequest);
      vi.spyOn(prisma.serviceRequest, "updateMany").mockImplementation(((args: Parameters<typeof realMany>[0]) =>
        "calendarSync" in args.data ? Promise.reject(dbError()) : realMany(args)) as never);
      vi.spyOn(prisma.requestEvent, "create").mockRejectedValue(dbError());
    };
    // Only the sync loads a request with its reservations and nothing else.
    const failSyncRead = () => {
      const real = prisma.serviceRequest.findUnique.bind(prisma.serviceRequest);
      vi.spyOn(prisma.serviceRequest, "findUnique").mockImplementation(((args: Parameters<typeof real>[0]) =>
        Object.keys(args.include ?? {}).join() === "reservations" ? Promise.reject(dbError()) : real(args)) as never);
    };
    const failSync = () => {
      failSyncRead();
      failWrites();
    };
    let log: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      log = vi.spyOn(console, "error").mockImplementation(() => {});
    });
    afterEach(() => vi.restoreAllMocks());
    const submitHeld = async () => {
      const r = await req.submitRequest(base({ clientRequestId: "sync-fail-0001" }));
      if (!r.ok) throw new Error(`submit reported ${r.code}`);
      expect(r).toMatchObject({ held: true, token: expect.any(String) });
      expect(r.duplicate).toBeUndefined();
      return r;
    };
    const row = (id: string) => prisma.serviceRequest.findUniqueOrThrow({ where: { id } });
    const recovers = async (id: string) => {
      const { calendarSync, calendarAttempts } = await row(id);
      expect(["PENDING", "FAILED"]).toContain(calendarSync);
      expect(calendarAttempts).toBeLessThan(20);
      await maint.runMaintenance();
    };

    it.each([
      ["before the calendar call", failSyncRead],
      ["before the calendar call, and again while recording it", failSync],
      ["after the calendar call, and again while recording it", failWrites],
      [
        "during the calendar call, with the failure not recorded",
        () => {
          google!.fail.write = 1;
          failWrites();
        },
      ],
    ])("a held request is reported as sent when the database fails %s", async (_when, breakIt) => {
      breakIt();
      const r = await submitHeld();
      expect(JSON.stringify(log.mock.calls)).toContain("[booking:calendar]");
      expect(JSON.stringify(log.mock.calls)).not.toMatch(/35569|Klient/);
      vi.restoreAllMocks();
      google!.fail.write = 0;
      expect(await prisma.serviceRequest.count()).toBe(1);
      await recovers(r.requestId);
      expect((await row(r.requestId)).calendarSync).toBe("SYNCED");
      expect(ours()).toHaveLength(1);
    });

    it("reports a failure instead of throwing when the calendar is not connected and the database fails", async () => {
      const r = await submitHeld();
      const saved = process.env.GOOGLE_CALENDAR_ID;
      delete process.env.GOOGLE_CALENDAR_ID;
      failWrites();
      try {
        expect(await sync.syncCalendar(r.requestId)).toBe("failed");
      } finally {
        process.env.GOOGLE_CALENDAR_ID = saved;
      }
    });

    it("keeps the recorded failure when only its history entry cannot be written", async () => {
      google!.fail.write = 1;
      vi.spyOn(prisma.requestEvent, "create").mockRejectedValue(dbError());
      const r = await submitHeld();
      expect(await row(r.requestId)).toMatchObject({ calendarSync: "FAILED", calendarAttempts: 1 });
    });

    it.each<[string, (r: { token: string; requestId: string }) => Promise<unknown>, string | null]>([
      ["customer cancels", (r) => req.customerCancel(r.token), null],
      ["owner declines", (r) => req.closeRequest(r.requestId, "arbri", "DECLINED"), null],
      ["owner asks for information", (r) => req.askForInfo(r.requestId, "arbri", "Sa dhoma?"), "Në shqyrtim"],
      ["owner sends an offer", (r) => req.sendRevision(r.requestId, "arbri", { priceLek: 30000, included: ["Kuzhina"], excluded: [], clarify: [] }), "Në pritje"],
      ["owner approves", (r) => req.approveOriginal(r.requestId, "arbri", {}), "Konfirmuar"],
    ])("%s on a synced request: the action is kept and the calendar catches up later", async (_what, action, expected) => {
      const r = await submitHeld();
      await prisma.serviceRequest.update({ where: { id: r.requestId }, data: { feasibilityOk: true, calendarAttempts: 20 } });
      failSync();
      await action(r);
      vi.restoreAllMocks();
      await recovers(r.requestId);
      expect((await row(r.requestId)).calendarSync).toBe(expected ? "SYNCED" : "NOT_NEEDED");
      expect(ours()).toHaveLength(expected ? 1 : 0);
      if (expected) expect(ours()[0].summary).toContain(expected);
    });

    it.each(["accepts", "declines"])("customer %s an offer while the sync fails: the calendar catches up later", async (answer) => {
      const r = await submitHeld();
      await req.sendRevision(r.requestId, "arbri", { priceLek: 30000, included: ["Kuzhina"], excluded: [], clarify: [] });
      const p = await prisma.proposal.findFirstOrThrow({ where: { requestId: r.requestId, version: 2 } });
      failSync();
      await (answer === "accepts" ? req.customerAccept(r.token, p.id) : req.customerDecline(r.token, p.id));
      vi.restoreAllMocks();
      await recovers(r.requestId);
      expect(ours().map((e) => e.summary)).toEqual(answer === "accepts" ? [expect.stringContaining("Konfirmuar")] : []);
    });

    it("removes a block whose id was never saved because the write after it failed", async () => {
      failWrites();
      const r = await submitHeld();
      vi.restoreAllMocks();
      expect(ours()).toHaveLength(1);
      expect((await row(r.requestId)).calendarEventId).toBeNull();
      await req.customerCancel(r.token);
      expect(ours()).toHaveLength(0);
    });

    it("maintenance finishes its other work, and a hold that expired is synced on the next run", async () => {
      const r = await submitHeld();
      await ageHold(r.requestId);
      await prisma.requestMedia.create({
        data: { draftKeyHash: "x", storageKey: "none", originalName: "a.jpg", kind: "photo", contentType: "image/jpeg", sizeBytes: 1, createdAt: new Date(Date.now() - 48 * 3600000) },
      });
      const saved = process.env.BOOKING_SETTINGS!;
      process.env.BOOKING_SETTINGS = JSON.stringify({ ...JSON.parse(saved), holdHours: 48 });
      failSync();
      try {
        expect(await maint.runMaintenance()).toMatchObject({ expired: 1, draftsDeleted: 1 });
      } finally {
        process.env.BOOKING_SETTINGS = saved;
      }
      vi.restoreAllMocks();
      expect(ours()).toHaveLength(1);
      await recovers(r.requestId);
      expect(ours()).toHaveLength(0);
    });

    it("a job sheet that cannot be created does not stop the approval or its calendar update", async () => {
      const r = await submitHeld();
      await prisma.serviceRequest.update({ where: { id: r.requestId }, data: { feasibilityOk: true } });
      vi.spyOn(prisma.serviceRequest, "findUniqueOrThrow").mockRejectedValue(dbError());
      await req.approveOriginal(r.requestId, "arbri", {});
      expect(JSON.stringify(log.mock.calls)).not.toMatch(/35569|Klient/);
      vi.restoreAllMocks();
      expect(await row(r.requestId)).toMatchObject({ status: "CONFIRMED", calendarSync: "SYNCED" });
      expect(ours()[0].summary).toContain("Konfirmuar");
    });

    it("a job sheet that cannot be created does not stop the customer's acceptance", async () => {
      const r = await submitHeld();
      await req.sendRevision(r.requestId, "arbri", { priceLek: 30000, included: ["Kuzhina"], excluded: [], clarify: [] });
      const p = await prisma.proposal.findFirstOrThrow({ where: { requestId: r.requestId, version: 2 } });
      vi.spyOn(prisma.serviceRequest, "findUniqueOrThrow").mockRejectedValue(dbError());
      await req.customerAccept(r.token, p.id);
      vi.restoreAllMocks();
      expect(await row(r.requestId)).toMatchObject({ status: "CONFIRMED", calendarSync: "SYNCED" });
    });

    it("a completed cleaning keeps its block when it is synced again", async () => {
      const r = await submitHeld();
      await prisma.serviceRequest.update({ where: { id: r.requestId }, data: { feasibilityOk: true } });
      google!.fail.write = 1;
      await req.approveOriginal(r.requestId, "arbri", {});
      google!.fail.write = 0;
      await req.closeRequest(r.requestId, "arbri", "COMPLETED");
      expect((await row(r.requestId)).calendarSync).toBe("NOT_NEEDED");
      expect(await sync.syncCalendar(r.requestId)).toBe("not-needed");
      expect(ours()).toHaveLength(1);
    });

    it("returns a working link for a repeated submission whose stored link cannot be read", async () => {
      const r = await submitHeld();
      await prisma.serviceRequest.update({ where: { id: r.requestId }, data: { publicTokenEnc: "unreadable" } });
      const again = await req.submitRequest(base({ clientRequestId: "sync-fail-0001" }));
      if (!again.ok) throw new Error(again.code);
      expect(again).toMatchObject({ duplicate: true, requestId: r.requestId });
      expect((await req.findByToken(again.token))?.id).toBe(r.requestId);
      expect(await prisma.serviceRequest.count()).toBe(1);
    });
  });

  describe("a request that changes while a background step is working on it", () => {
    beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
    afterEach(() => {
      google!.hook.onCall = null;
      vi.restoreAllMocks();
    });
    const submitHeld = async () => {
      const r = await req.submitRequest(base());
      if (!r.ok) throw new Error(r.code);
      return r;
    };
    const row = (id: string) => prisma.serviceRequest.findUniqueOrThrow({ where: { id }, include: { reservations: { where: { status: { not: "released" } } } } });
    const once = (method: string, change: () => Promise<unknown>) => {
      google!.hook.onCall = async (called) => {
        if (called !== method) return;
        google!.hook.onCall = null;
        await change();
      };
    };

    it("a cancellation during an older sync leaves no block behind", async () => {
      const r = await submitHeld();
      once("PUT", () => req.customerCancel(r.token));
      await sync.syncCalendar(r.requestId);
      expect(await row(r.requestId)).toMatchObject({ status: "CANCELLED", calendarSync: "NOT_NEEDED" });
      expect(ours()).toHaveLength(0);
    });

    it("an approval during an older sync ends with the confirmed block", async () => {
      const r = await submitHeld();
      await prisma.serviceRequest.update({ where: { id: r.requestId }, data: { feasibilityOk: true } });
      once("PUT", () => req.approveOriginal(r.requestId, "arbri", {}));
      await sync.syncCalendar(r.requestId);
      expect((await row(r.requestId)).calendarSync).toBe("SYNCED");
      expect(ours().map((e) => e.summary)).toEqual([expect.stringContaining("Konfirmuar")]);
    });

    it("a request that never stops changing is recorded as failed and retried later", async () => {
      const r = await submitHeld();
      google!.hook.onCall = () => prisma.serviceRequest.update({ where: { id: r.requestId }, data: { plannedMinutes: { increment: 1 } } });
      await prisma.serviceRequest.update({ where: { id: r.requestId }, data: { plannedMinutes: 1 } });
      expect(await sync.syncCalendar(r.requestId)).toBe("failed");
      expect(await row(r.requestId)).toMatchObject({ calendarSync: "FAILED", calendarAttempts: 1 });
      google!.hook.onCall = null;
      await maint.runMaintenance();
      expect((await row(r.requestId)).calendarSync).toBe("SYNCED");
    });

    it("the drift check does not overwrite a change that is still waiting for its sync", async () => {
      const r = await submitHeld();
      google!.events.delete(ours()[0].id);
      once("GET", () => prisma.serviceRequest.update({ where: { id: r.requestId }, data: { calendarSync: "PENDING" } }));
      expect(await sync.checkDrift(r.requestId)).toBe("skipped");
      expect((await row(r.requestId)).calendarSync).toBe("PENDING");
      expect(await prisma.requestEvent.count({ where: { action: "calendar_drift" } })).toBe(0);
    });

    it("an offer accepted while its hold is expiring stays confirmed with its time reserved", async () => {
      const r = await submitHeld();
      await req.sendRevision(r.requestId, "arbri", { priceLek: 30000, included: ["Kuzhina"], excluded: [], clarify: [] });
      const p = await prisma.proposal.findFirstOrThrow({ where: { requestId: r.requestId, version: 2 } });
      await ageHold(r.requestId);
      const real = prisma.serviceRequest.findMany.bind(prisma.serviceRequest);
      vi.spyOn(prisma.serviceRequest, "findMany").mockImplementation((async (args: Parameters<typeof real>[0]) => {
        const found = await real(args);
        if (args?.where?.dateMode === "HELD") await req.customerAccept(r.token, p.id);
        return found;
      }) as never);
      const saved = process.env.BOOKING_SETTINGS!;
      process.env.BOOKING_SETTINGS = JSON.stringify({ ...JSON.parse(saved), holdHours: 48 });
      try {
        expect((await maint.runMaintenance()).expired).toBe(0);
      } finally {
        process.env.BOOKING_SETTINGS = saved;
      }
      const after = await row(r.requestId);
      expect(after).toMatchObject({ status: "CONFIRMED", dateMode: "HELD", calendarSync: "SYNCED" });
      expect(after.reservations.map((x) => x.status)).toEqual(["confirmed"]);
      expect(ours()[0].summary).toContain("Konfirmuar");
    });

    const priceOnly = { priceLek: 30000, included: ["Kuzhina"], excluded: [], clarify: [] };

    it.each(["accept", "decline"] as const)("a customer cannot %s an offer the owner has just replaced", async (answer) => {
      const r = await submitHeld();
      await req.sendRevision(r.requestId, "arbri", priceOnly);
      const old = await prisma.proposal.findFirstOrThrow({ where: { requestId: r.requestId, version: 2 } });
      const real = prisma.serviceRequest.findUnique.bind(prisma.serviceRequest);
      let replaced = false;
      vi.spyOn(prisma.serviceRequest, "findUnique").mockImplementation((async (args: Parameters<typeof real>[0]) => {
        const found = await real(args);
        if (!replaced && args.where.publicTokenHash) {
          replaced = true;
          await req.sendRevision(r.requestId, "arbri", { ...priceOnly, priceLek: 35000 });
        }
        return found;
      }) as never);
      await expect(answer === "accept" ? req.customerAccept(r.token, old.id) : req.customerDecline(r.token, old.id)).rejects.toThrow(req.WorkflowError);
      expect(replaced).toBe(true);
      const after = await row(r.requestId);
      expect(after.status).toBe("AWAITING_CUSTOMER");
      expect(after.reservations.map((x) => x.status)).toEqual(["held"]);
      const versions = await prisma.proposal.findMany({ where: { requestId: r.requestId }, orderBy: { version: "asc" } });
      expect(versions.map((v) => v.status)).toEqual(["SUPERSEDED", "SUPERSEDED", "PROPOSED"]);
    });

    const submitAndExpire = async () => {
      const r = await submitHeld();
      await ageHold(r.requestId);
      const saved = process.env.BOOKING_SETTINGS!;
      process.env.BOOKING_SETTINGS = JSON.stringify({ ...JSON.parse(saved), holdHours: 48 });
      try {
        expect((await maint.runMaintenance()).expired).toBe(1);
      } finally {
        process.env.BOOKING_SETTINGS = saved;
      }
      return r;
    };

    it("a price-only offer after the hold expired holds the time again", async () => {
      const r = await submitAndExpire();
      await req.sendRevision(r.requestId, "arbri", priceOnly);
      const after = await row(r.requestId);
      expect(after).toMatchObject({ status: "AWAITING_CUSTOMER", dateMode: "HELD", calendarSync: "SYNCED" });
      expect(after.reservations.map((x) => x.status)).toEqual(["held"]);
      expect(ours()).toHaveLength(1);
    });

    it.each([["is still active", false], ["had expired", true]] as const)("a new offer keeps its time for the full holdHours when the first hold %s", async (_, expired) => {
      const r = expired ? await submitAndExpire() : await submitHeld();
      if (!expired) await ageHold(r.requestId);
      await req.sendRevision(r.requestId, "arbri", priceOnly);
      const saved = process.env.BOOKING_SETTINGS!;
      process.env.BOOKING_SETTINGS = JSON.stringify({ ...JSON.parse(saved), holdHours: 48 });
      try {
        expect((await maint.runMaintenance()).expired).toBe(0);
        await ageHold(r.requestId);
        expect((await maint.runMaintenance()).expired).toBe(1);
      } finally {
        process.env.BOOKING_SETTINGS = saved;
      }
    });

    it("completing a job clears a calendar warning that no longer matters", async () => {
      const r = await submitHeld();
      await prisma.serviceRequest.update({ where: { id: r.requestId }, data: { status: "CONFIRMED", calendarSync: "DRIFT", calendarSyncError: "x" } });
      await req.closeRequest(r.requestId, "arbri", "COMPLETED");
      expect(await row(r.requestId)).toMatchObject({ status: "COMPLETED", calendarSync: "NOT_NEEDED", calendarSyncError: null });
      expect((await maint.runMaintenance()).attention).toBe(0);
      expect(ours()).toHaveLength(1);
    });

    it("a cancellation while the calendar is not connected removes the block once it is again", async () => {
      const r = await submitHeld();
      const saved = process.env.GOOGLE_CALENDAR_ID;
      delete process.env.GOOGLE_CALENDAR_ID;
      try {
        await req.customerCancel(r.token, "");
      } finally {
        process.env.GOOGLE_CALENDAR_ID = saved;
      }
      expect(await row(r.requestId)).toMatchObject({ status: "CANCELLED", calendarSync: "FAILED" });
      expect(ours()).toHaveLength(1);
      await maint.runMaintenance();
      expect(await row(r.requestId)).toMatchObject({ calendarSync: "NOT_NEEDED", calendarEventId: null });
      expect(ours()).toHaveLength(0);
    });

    it("daily retries while the calendar is not connected leave the closing date of the request alone", async () => {
      const r = await submitHeld();
      const saved = process.env.GOOGLE_CALENDAR_ID;
      delete process.env.GOOGLE_CALENDAR_ID;
      try {
        await req.customerCancel(r.token, "");
        const { updatedAt } = await row(r.requestId);
        await maint.runMaintenance();
        expect(await row(r.requestId)).toMatchObject({ calendarSync: "FAILED", updatedAt });
      } finally {
        process.env.GOOGLE_CALENDAR_ID = saved;
      }
    });

    it("a price-only offer is refused, with the reason, when the expired time was taken by someone else", async () => {
      const r = await submitAndExpire();
      await submitHeld();
      await expect(req.sendRevision(r.requestId, "arbri", priceOnly)).rejects.toThrow(req.WorkflowError);
      expect(await row(r.requestId)).toMatchObject({ status: "PENDING_REVIEW", dateMode: "PREFERRED", reservations: [] });
    });
  });

  describe("the owner alert goes out once per saved request", () => {
    beforeEach(() => {
      sendEmail.mockReset().mockResolvedValue({ error: null });
      vi.stubEnv("RESEND_API_KEY", "test");
      vi.stubEnv("EMAIL_TO", "owner@example.test");
      vi.stubEnv("EMAIL_FROM", "site@example.test");
    });
    afterEach(() => {
      vi.unstubAllEnvs();
      vi.restoreAllMocks();
    });
    const submit = async () => {
      const r = await req.submitRequest(base({ clientRequestId: "alert-once-0001" }));
      if (!r.ok) throw new Error(r.code);
      return r;
    };
    const status = async (id: string) => (await prisma.serviceRequest.findUniqueOrThrow({ where: { id } })).notifyStatus;

    it("sends one alert however many times the same request is announced", async () => {
      const first = await submit();
      const retry = await submit();
      expect(retry).toMatchObject({ duplicate: true, requestId: first.requestId });
      await Promise.all([first, retry, retry].map((r) => m!.notify.notifyOwnerNewRequest(r.requestId)));
      await m!.notify.notifyOwnerNewRequest(retry.requestId);
      expect(sendEmail).toHaveBeenCalledOnce();
      expect(await status(first.requestId)).toBe("email:sent; whatsapp:skipped");
    });

    it("shows how soon and which ad first, and leaves both out of a request that has neither", async () => {
      const urgent = await req.submitRequest(base({ clientRequestId: "alert-ads-0001", timing: "sa-me-shpejt", utmContent: "uji-i-zi_v2", fbclid: "IwAR2_x-9" }));
      if (!urgent.ok) throw new Error(urgent.code);
      expect(await prisma.serviceRequest.findUniqueOrThrow({ where: { id: urgent.requestId } })).toMatchObject({ timing: "sa-me-shpejt", utmContent: "uji-i-zi_v2", fbclid: "IwAR2_x-9" });
      await m!.notify.notifyOwnerNewRequest(urgent.requestId);
      const mail = sendEmail.mock.calls[0][0];
      expect(mail.subject).toMatch(/^Sa më shpejt\. Kërkesë e re/);
      expect(mail.text.split("\n").slice(0, 2)).toEqual(["Kur i duhet: Sa më shpejt", "Reklama: uji-i-zi_v2"]);
      expect(mail.text).not.toContain("IwAR2");

      sendEmail.mockClear();
      const plain = await req.submitRequest(base({ clientRequestId: "alert-ads-0002", slot: undefined }));
      if (!plain.ok) throw new Error(plain.code);
      await m!.notify.notifyOwnerNewRequest(plain.requestId);
      const other = sendEmail.mock.calls[0][0];
      expect(other.subject).toMatch(/^Kërkesë e re/);
      expect(`${other.subject}${other.text}`).not.toMatch(/Kur i duhet|Reklama|null|undefined/);
    });

    it("still alerts, with the link only, when the request cannot be read", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const r = await submit();
      vi.spyOn(prisma.serviceRequest, "findUnique").mockRejectedValue(new Error("down"));
      await m!.notify.notifyOwnerNewRequest(r.requestId);
      vi.restoreAllMocks();
      expect(sendEmail).toHaveBeenCalledOnce();
      expect(sendEmail.mock.calls[0][0].text).toContain(`/admin/kerkesa/${r.requestId}`);
      expect(await status(r.requestId)).toContain("email:sent");
    });

    it("still alerts, with the link only, when the saved offer cannot be read", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      const r = await submit();
      await prisma.proposal.updateMany({ where: { requestId: r.requestId }, data: { snapshot: {} } });
      expect(await m!.notify.notifyOwnerNewRequest(r.requestId)).toBe(true);
      expect(sendEmail).toHaveBeenCalledOnce();
      expect(sendEmail.mock.calls[0][0].text).toContain(`/admin/kerkesa/${r.requestId}`);
      expect(JSON.stringify(log.mock.calls)).not.toMatch(/35569|Klient/);
    });

    it("maintenance does not alert for a demo request", async () => {
      const r = await req.submitRequest(base({ demo: true }));
      if (!r.ok) throw new Error(r.code);
      await maint.runMaintenance(new Date(Date.now() + 11 * 60000));
      expect(sendEmail.mock.calls.filter(([mail]) => mail.text.includes(`/admin/kerkesa/${r.requestId}`))).toEqual([]);
      expect(await status(r.requestId)).toBe("skipped (demo)");
    });

    it("still alerts when the claim cannot be written: a possible second alert beats a missing one", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const r = await submit();
      vi.spyOn(prisma.serviceRequest, "updateMany").mockRejectedValue(new Error("down"));
      await m!.notify.notifyOwnerNewRequest(r.requestId);
      expect(sendEmail).toHaveBeenCalledOnce();
    });

    const later = () => new Date(Date.now() + 11 * 60000);

    it("sends a failed alert again, from a retry or from maintenance, and stops once it is delivered", async () => {
      const r = await submit();
      sendEmail.mockResolvedValue({ error: { name: "application_error", message: "down" } });
      await m!.notify.notifyOwnerNewRequest(r.requestId);
      expect(await status(r.requestId)).toContain("email:failed");
      await m!.notify.notifyOwnerNewRequest(r.requestId);
      expect(sendEmail).toHaveBeenCalledTimes(2);
      sendEmail.mockResolvedValue({ error: null });
      expect((await maint.runMaintenance(later())).alerted).toBe(1);
      expect(sendEmail).toHaveBeenCalledTimes(3);
      expect(await status(r.requestId)).toContain("email:sent");
      expect((await maint.runMaintenance(later())).alerted).toBe(0);
      await m!.notify.notifyOwnerNewRequest(r.requestId, later());
      expect(sendEmail).toHaveBeenCalledTimes(3);
      // Same key each time, so Resend drops a repeat of an email it already accepted.
      const keys = new Set(sendEmail.mock.calls.map((c) => c[1]?.idempotencyKey));
      expect([...keys]).toEqual([expect.stringMatching(new RegExp(`^request-alert/${r.requestId}/[0-9a-f]{16}$`))]);
    });

    it("sends an alert that was interrupted, but not one that is still being sent", async () => {
      const r = await submit();
      await prisma.serviceRequest.update({ where: { id: r.requestId }, data: { notifyStatus: "sending" } });
      await m!.notify.notifyOwnerNewRequest(r.requestId);
      expect(sendEmail).not.toHaveBeenCalled();
      expect((await maint.runMaintenance(later())).alerted).toBe(1);
      expect(sendEmail).toHaveBeenCalledOnce();
    });

    it("maintenance alerts for a request whose alert never started, but leaves a new one to its own request", async () => {
      await submit();
      expect((await maint.runMaintenance()).alerted).toBe(0);
      expect(sendEmail).not.toHaveBeenCalled();
      expect((await maint.runMaintenance(later())).alerted).toBe(1);
      expect(sendEmail).toHaveBeenCalledOnce();
    });

    it("does not repeat alerts when no channel is set up", async () => {
      vi.stubEnv("RESEND_API_KEY", "");
      const r = await submit();
      await m!.notify.notifyOwnerNewRequest(r.requestId);
      expect((await maint.runMaintenance(later())).alerted).toBe(0);
    });

    it("logs only the kind of error when an update email fails", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      const r = await submit();
      sendEmail.mockResolvedValue({ error: { name: "validation_error", message: "bad: Klient Test +355690000001" } });
      await m!.notify.notifyOwnerUpdate(r.requestId, "Klienti anuloi");
      expect(JSON.stringify(log.mock.calls)).toContain("validation_error");
      expect(JSON.stringify(log.mock.calls)).not.toMatch(/35569|Klient/);
    });

    it("sends nothing for a request that does not exist", async () => {
      await m!.notify.notifyOwnerNewRequest("missing");
      expect(sendEmail).not.toHaveBeenCalled();
    });
  });

  it("services without configured capacity collect a preferred date, explicitly not held", async () => {
    const r = await req.submitRequest(base({ service: "divane", answers: { sofas: 2 }, slot: { date: day, time: "08:00" } }));
    expect(r).toMatchObject({ ok: true, held: false });
    if (!r.ok) return;
    const row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId } });
    expect(row).toMatchObject({ dateMode: "PREFERRED", preferredDate: day });
    expect(ours()).toHaveLength(0);
  });

  it("no-photo submission works; owner notification status is recorded apart from the booking", async () => {
    const r = await req.submitRequest(base({ slot: undefined, preferredDate: undefined }));
    if (!r.ok) throw new Error();
    await m!.notify.notifyOwnerNewRequest(r.requestId);
    const row = await prisma.serviceRequest.findUniqueOrThrow({ where: { id: r.requestId } });
    expect(row).toMatchObject({ dateMode: "NONE", status: "PENDING_REVIEW", notifyStatus: "email:skipped; whatsapp:skipped" });
  });

  it("uploads: real photo accepted, fake file rejected, wrong draft key refused, customers can't see others' media", async () => {
    const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)]);
    const init = async (name: string, type: string, size: number, draftKey?: string) =>
      (await m!.mediaInit.POST(new Request("http://x/api/kerkesa/media", { method: "POST", headers: { "x-forwarded-for": "10.2.0.1" }, body: JSON.stringify({ name, type, size, draftKey }) }))).json();
    const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

    const a = await init("dhoma.jpg", "image/jpeg", jpeg.length);
    expect(a.upload.url).toBe(`/api/kerkesa/media/${a.id}`);
    const put = await m!.mediaOne.PUT(new Request("http://x", { method: "PUT", headers: { "x-draft-key": a.draftKey }, body: jpeg }), ctx(a.id));
    expect(put.status).toBe(200);
    expect((await m!.mediaOne.POST(new Request("http://x", { method: "POST", headers: { "x-draft-key": a.draftKey } }), ctx(a.id))).status).toBe(200);

    const fake = Buffer.from("<html>not a photo</html>");
    const b = await init("foto.jpg", "image/jpeg", fake.length, a.draftKey);
    await m!.mediaOne.PUT(new Request("http://x", { method: "PUT", headers: { "x-draft-key": a.draftKey }, body: fake }), ctx(b.id));
    expect((await m!.mediaOne.POST(new Request("http://x", { method: "POST", headers: { "x-draft-key": a.draftKey } }), ctx(b.id))).status).toBe(422);

    const stranger = await init("x.jpg", "image/jpeg", 10);
    expect((await m!.mediaOne.DELETE(new Request("http://x", { method: "DELETE", headers: { "x-draft-key": stranger.draftKey } }), ctx(a.id))).status).toBe(404);
    expect((await init("doc.pdf", "application/pdf", 10)).error).toBeTruthy();

    const mine = await req.submitRequest(base({ slot: undefined, draftKey: a.draftKey, mediaIds: [a.id] }));
    const other = await req.submitRequest(base({ slot: undefined, phone: "+355690000077" }));
    if (!mine.ok || !other.ok) throw new Error();
    const view = (token: string) => m!.customerMedia.GET(new Request("http://x"), { params: Promise.resolve({ token, id: a.id }) });
    const ok = await view(mine.token);
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("private, no-store");
    expect((await view(other.token)).status).toBe(404);
    expect((await view("x".repeat(43))).status).toBe(404);

    // A media id from someone else's draft can't be attached to a new request.
    const c = await init("c.jpg", "image/jpeg", jpeg.length);
    const steal = await req.submitRequest(base({ slot: undefined, draftKey: stranger.draftKey, mediaIds: [c.id] }));
    expect(steal).toMatchObject({ ok: false, code: "media" });
  });

  it("an edited form sent again after a lost answer keeps its photos, and nobody else can take them", async () => {
    const { hashToken } = await import("@/lib/booking/tokens");
    const draftKey = "k".repeat(43);
    const photo = await prisma.requestMedia.create({
      data: { draftKeyHash: hashToken(draftKey), storageKey: "test/moved.jpg", originalName: "moved.jpg", contentType: "image/jpeg", sizeBytes: 10, kind: "photo", status: "ready" },
    });
    const send = (clientRequestId: string, over = {}) => req.submitRequest(base({ slot: undefined, draftKey, mediaIds: [photo.id], clientRequestId, ...over }));
    const owner = async () => (await prisma.requestMedia.findUniqueOrThrow({ where: { id: photo.id } })).requestId;

    const first = await send("lost-answer-0001");
    const edited = await send("lost-answer-0002", { note: "Kati i tretë" });
    if (!first.ok || !edited.ok) throw new Error("both versions must be saved");
    expect(edited.requestId).not.toBe(first.requestId);
    expect(await owner()).toBe(edited.requestId);
    const actions = async (requestId: string) => (await prisma.requestEvent.findMany({ where: { requestId } })).map((e) => e.action);
    expect(await actions(first.requestId)).toContain("replaced_by_newer");
    expect(await actions(edited.requestId)).toContain("replaces_older");

    expect(await send("lost-answer-0003", { draftKey: "s".repeat(43) })).toMatchObject({ ok: false, code: "media" });
    expect(await owner()).toBe(edited.requestId);

    // Once the owner has acted on a request, its photos stay with it.
    await prisma.serviceRequest.update({ where: { id: edited.requestId }, data: { status: "CONFIRMED" } });
    expect(await send("lost-answer-0004")).toMatchObject({ ok: false, code: "media" });
    expect(await owner()).toBe(edited.requestId);
  });

  it("the status page thanks for a new request once, and for the answer after the owner asked something", async () => {
    const r = await req.submitRequest(base({ clientRequestId: "status-page-0001", slot: undefined }));
    if (!r.ok) throw new Error(r.code);
    const page = async () => m!.html(await m!.statusPage({ params: Promise.resolve({ token: r.token }), searchParams: Promise.resolve({}) }));
    expect(await page()).toContain("E morëm kërkesën.");
    await req.askForInfo(r.requestId, "arbri", "Sa dhoma ka?");
    expect(await page()).not.toContain("E morëm kërkesën.");
    await req.customerReply(r.token, "Tri dhoma");
    const answered = await page();
    expect(answered).toContain("E morëm përgjigjen tuaj");
    expect(answered).not.toContain("E morëm kërkesën.");
  });
});
