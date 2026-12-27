// The email list against a real (local, throwaway) Postgres with Resend replaced by a counter.
// Skipped when TEST_DATABASE_URL isn't set. Never point it at a real database: it TRUNCATEs.
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { prepareLocalDatabase } from "./local-db";

const resend = vi.hoisted(() => ({ send: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn(), addSegment: vi.fn() }));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: resend.send };
    contacts = { create: resend.create, update: resend.update, remove: resend.remove, segments: { add: resend.addSegment } };
  },
}));

const DB = process.env.TEST_DATABASE_URL;
if (DB) {
  prepareLocalDatabase(DB);
  Object.assign(process.env, { RESEND_API_KEY: "re_test" });
  delete process.env.RESEND_LIST_SEGMENT_ID;
}
const m = DB
  ? {
      prisma: (await import("@/lib/prisma")).prisma,
      subs: await import("@/lib/list/subscribers"),
      send: await import("@/lib/list/send"),
      contacts: await import("@/lib/list/contacts"),
      tokens: await import("@/lib/booking/tokens"),
      admin: await import("@/lib/list/admin"),
      after: await import("@/lib/list/after"),
      maint: await import("@/lib/booking/maintenance"),
    }
  : null;

const start = new Date("2026-12-26T15:00:00Z");
const day = (n: number, hour = 6) => new Date(Date.UTC(2026, 11, 26 + n, hour));
const ok = { data: { id: "e1" }, error: null };
const fail = (name: string) => ({ data: null, error: { name, message: "to someone@example.com", statusCode: 400 } });
const address = "Ana.Test@Example.com ";
const REQUEST = { service: "me-themel", catalogVersion: "test", answers: {}, name: "Test", phone: "+355690000001", publicTokenEnc: "x" };

describe.skipIf(!m)("email list with a real database", () => {
  // Vitest still collects a skipped suite, so don't touch the modules when they weren't loaded.
  const { prisma, subs, send, contacts, tokens, admin, after, maint } = m ?? ({} as NonNullable<typeof m>);
  const fast = { pauseMs: 0, retryMs: 0 };
  const row = () => prisma.subscriber.findUniqueOrThrow({ where: { email: "ana.test@example.com" } });
  const run = (now: Date) => send.sendDueListEmails(now, fast);
  const subjects = () => resend.send.mock.calls.map(([mail]) => mail.subject as string);
  async function join(over: Partial<Parameters<typeof subs.signUp>[0]> = {}, now = start) {
    const { id } = await subs.signUp({ email: address, consent: false, source: "popup", ...over }, now);
    await send.sendList(id, now, fast);
    return id;
  }

  beforeEach(async () => {
    await prisma.$executeRawUnsafe('TRUNCATE "subscribers", "service_requests" CASCADE');
    for (const fn of Object.values(resend)) fn.mockReset().mockResolvedValue(ok);
    delete process.env.RESEND_LIST_SEGMENT_ID;
    delete process.env.LIST_INSTANT_LIMIT;
    // Emptied, not deleted, so a `.env` file cannot turn the owner's alert on in the other tests.
    Object.assign(process.env, { RESEND_API_KEY: "re_test", EMAIL_TO: "", EMAIL_FROM: "" });
  });
  const people = (count: number, over: object) =>
    prisma.subscriber.createMany({
      data: Array.from({ length: count }, (_, i) => {
        const token = tokens.newToken();
        return { email: `p${i}@example.com`, source: "popup", tokenHash: tokens.hashToken(token), tokenEnc: tokens.encryptToken(token), ...over };
      }),
    });
  afterAll(() => prisma.$disconnect());

  it("sends only the list without the tick", async () => {
    await join();
    for (const d of [2, 5, 9, 14, 30]) await run(day(d));
    expect(subjects()).toEqual(["Ja lista: vendet që harrohen"]);
    expect(await row()).toMatchObject({ marketingConsent: false, consentText: null, consentAt: null, nextSendAt: null, step: 1 });
  });

  it("sends the five emails on days 0, 2, 5, 9 and 14 with the tick, and stores the sentence, time and source", async () => {
    await join({ consent: true, utmCampaign: "vjeshte" });
    const perDay: Record<number, number> = {};
    for (let d = 1; d <= 40; d++) {
      const { sent } = await run(day(d));
      if (sent) perDay[d] = sent;
    }
    expect(perDay).toEqual({ 2: 1, 5: 1, 9: 1, 14: 1 });
    expect(subjects()).toEqual([
      "Ja lista: vendet që harrohen",
      "Ky ujë doli nga një larje",
      "Sa kushton një pastrim me themel?",
      "Çfarë shkruhet në ofertën tuaj",
      "Ta planifikojmë, apo jo tani?",
    ]);
    expect(await row()).toMatchObject({
      marketingConsent: true,
      consentText: "Dua edhe këshilla dhe oferta me email. Çregjistrohem kur të dua.",
      consentAt: start,
      source: "popup",
      utmCampaign: "vjeshte",
    });
  });

  it("stops after an unsubscribe, and only a new tick starts it again where it stopped", async () => {
    await join({ consent: true });
    await run(day(2));
    const mail = resend.send.mock.calls[1][0];
    const token = /cregjistrohu\/([\w-]{43})/.exec(mail.html)![1];
    expect(mail.headers["List-Unsubscribe"]).toContain(`/api/lista/cregjistrim/${token}>`);
    expect(mail.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(await subs.unsubscribe(token, day(3))).toBe(true);
    await run(day(20));
    await join({}, day(21));
    await run(day(22));
    expect(subjects()).toHaveLength(2);
    expect((await row()).unsubscribedAt).toEqual(day(3));

    await join({ consent: true }, day(23));
    expect(await row()).toMatchObject({ unsubscribedAt: null, consentAt: day(23) });
    await run(day(40));
    expect(subjects().slice(2)).toEqual(["Ja lista: vendet që harrohen", "Sa kushton një pastrim me themel?"]);
  });

  it("stops when a request arrives with the same email", async () => {
    await join({ consent: true });
    await subs.recordRequest({ email: "ANA.test@example.com", consent: false }, day(1));
    await run(day(20));
    expect(subjects()).toHaveLength(1);
    expect((await row()).convertedAt).toEqual(day(1));
  });

  it("keeps consent given on /oferta without sending the list or the sequence", async () => {
    await subs.recordRequest({ email: address, consent: true, utmSource: "ig" }, start);
    await run(day(20));
    expect(resend.send).not.toHaveBeenCalled();
    expect(await row()).toMatchObject({ source: "oferta", marketingConsent: true, convertedAt: start, utmSource: "ig" });
  });

  it("saves nothing for a request without the tick from someone who is not on the list", async () => {
    await subs.recordRequest({ email: address, consent: false }, start);
    expect(await prisma.subscriber.count()).toBe(0);
  });

  it("sends once when two runs overlap", async () => {
    await join({ consent: true });
    const [a, b] = await Promise.all([run(day(2)), run(day(2))]);
    expect(a.sent + b.sent).toBe(1);
    expect((await run(day(2))).sent).toBe(0);
    expect(subjects()).toHaveLength(2);
  });

  it("sends the list once per 24 hours, also when two sign-ups arrive together", async () => {
    await Promise.all([join(), join()]);
    await join({}, new Date(start.getTime() + 23 * 3600000));
    expect(subjects()).toHaveLength(1);
    await join({}, new Date(start.getTime() + 25 * 3600000));
    expect(subjects()).toHaveLength(2);
    expect(await prisma.subscriber.count()).toBe(1);
  });

  it("adds consent on a second sign-up and never removes it", async () => {
    await join();
    await join({ consent: true }, day(1));
    await join({ consent: false }, day(1, 7));
    expect(await row()).toMatchObject({ marketingConsent: true, consentAt: day(1) });
    await run(day(3));
    expect(subjects().at(-1)).toBe("Ky ujë doli nga një larje");
  });

  it("tries a failed list again on the next run and gives up after three days", async () => {
    resend.send.mockResolvedValue(fail("application_error"));
    await join();
    expect((await row()).listSentAt).toBeNull();
    resend.send.mockResolvedValue(ok);
    expect((await run(day(1))).sent).toBe(1);
    expect((await row()).listSentAt).toEqual(day(1));

    await prisma.subscriber.updateMany({ data: { listRequestedAt: start, listSentAt: null } });
    expect((await run(day(9))).sent).toBe(0);
  });

  it("keeps a sequence email when the run has to stop, and moves on when Resend refuses it or never answers", async () => {
    await join({ consent: true });
    resend.send.mockResolvedValueOnce(fail("daily_quota_exceeded"));
    expect(await run(day(2))).toMatchObject({ sent: 0, stopped: "daily_quota_exceeded" });
    expect((await row()).step).toBe(1);

    resend.send.mockResolvedValueOnce(fail("application_error")).mockResolvedValueOnce(fail("application_error"));
    await run(day(3));
    expect(await row()).toMatchObject({ step: 2, nextSendAt: day(6, 0) });

    resend.send.mockResolvedValueOnce(fail("validation_error"));
    await run(day(6));
    expect(await row()).toMatchObject({ step: 3, nextSendAt: day(10, 0) });
    const calls = resend.send.mock.calls.length;
    expect((await run(day(6))).sent).toBe(0);
    expect(resend.send).toHaveBeenCalledTimes(calls);
  });

  it("asks again with the same key when Resend does not answer", async () => {
    await join({ consent: true });
    for (const lost of [fail("application_error"), fail("concurrent_idempotent_requests")]) {
      resend.send.mockClear();
      resend.send.mockResolvedValueOnce(lost);
      const { nextSendAt } = await row();
      expect((await run(nextSendAt!)).sent).toBe(1);
      const keys = resend.send.mock.calls.map(([, options]) => options.idempotencyKey);
      expect(keys).toHaveLength(2);
      expect(keys[0]).toBe(keys[1]);
    }
  });

  it("stops the run after three emails without an answer, but not after refused addresses", async () => {
    await people(10, { marketingConsent: true, step: 1, nextSendAt: day(1) });
    resend.send.mockResolvedValue(fail("application_error"));
    expect(await run(day(2))).toEqual({ sent: 0, stopped: "no_answer" });
    expect(await prisma.subscriber.count({ where: { step: 1 } })).toBe(7);
    resend.send.mockResolvedValue(fail("validation_error"));
    expect(await run(day(2))).toEqual({ sent: 0 });
    expect(await prisma.subscriber.count({ where: { step: 1 } })).toBe(0);
  });

  it("sends the list on the next run when the first attempt was cut off", async () => {
    const { id } = await subs.signUp({ email: address, consent: true, source: "popup" }, start);
    let cut!: (e: Error) => void;
    resend.send.mockImplementationOnce(() => new Promise((_, reject) => (cut = reject)));
    const first = send.sendList(id, start, fast);
    await vi.waitFor(() => expect(resend.send).toHaveBeenCalledTimes(1));
    // Still being sent: nobody else sends it.
    expect(await send.sendList(id, new Date(start.getTime() + 60000), fast)).toBeNull();
    expect((await run(day(1))).sent).toBe(1);
    const keys = resend.send.mock.calls.map(([, options]) => options.idempotencyKey);
    expect(keys[0]).toBe(keys[1]);
    // The late answer of the first attempt changes nothing.
    cut(new Error("closed"));
    await first;
    expect(await row()).toMatchObject({ listRequestedAt: null, listSentAt: day(1), step: 1 });
    expect((await run(day(1, 7))).sent).toBe(0);
  });

  it("leaves the list to the daily run when many were sent today", async () => {
    process.env.LIST_INSTANT_LIMIT = "3";
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    await people(3, { step: 1, listSentAt: new Date(), listInstantAt: new Date() });
    await after.deliverSignUp(await subs.signUp({ email: address, consent: false, source: "popup" }));
    expect(resend.send).not.toHaveBeenCalled();
    expect(JSON.stringify(log.mock.calls)).toContain("daily run");
    expect(JSON.stringify(log.mock.calls)).not.toContain("@");
    log.mockRestore();
    expect((await run(new Date(Date.now() + 3600000))).sent).toBe(1);

  });

  it("does not count lists of the daily run against the immediate ones", async () => {
    process.env.LIST_INSTANT_LIMIT = "2";
    const now = new Date();
    await people(3, { listRequestedAt: new Date(now.getTime() - 86400000) });
    expect((await run(now)).sent).toBe(3);
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const name of ["a", "b", "c"]) {
      await after.deliverSignUp(await subs.signUp({ email: `${name}@example.com`, consent: false, source: "popup" }));
    }
    log.mockRestore();
    expect(resend.send.mock.calls.slice(3).map(([mail]) => mail.to)).toEqual(["a@example.com", "b@example.com"]);
  });

  describe("the owner's alert", () => {
    const OWNER = "owner@example.com";
    const alerts = () => resend.send.mock.calls.map(([mail]) => mail).filter((mail) => mail.to === OWNER);
    const arrive = async (over: Partial<Parameters<typeof subs.signUp>[0]> = {}) =>
      after.deliverSignUp(await subs.signUp({ email: address, consent: false, source: "popup", ...over }));
    beforeEach(() => {
      Object.assign(process.env, { EMAIL_TO: OWNER, EMAIL_FROM: "Limoni <kerkesa@example.com>" });
    });

    it("tells the owner once about a new person, after the list and without the address", async () => {
      await arrive({ consent: true, source: "footer", utmContent: "video-1" });
      expect(resend.send.mock.calls.map(([mail]) => mail.to)).toEqual(["ana.test@example.com", OWNER]);
      const [mail] = alerts();
      expect(mail.subject).toBe("Person i ri në listë: Fundi i kryefaqes");
      expect(mail.text).toContain("Reklama: video-1");
      expect(mail.text).toContain("Do këshilla dhe oferta: Po");
      expect(mail.text).toContain("/admin/lista");
      expect(JSON.stringify(mail).toLowerCase()).not.toContain("ana.test");
      // The words of the request alert do not belong here.
      expect(mail.html).not.toContain("kërkesën");
      expect(mail.html).not.toContain("miratoni");

      await arrive({ consent: true });
      expect(alerts()).toHaveLength(1);
    });

    it("stops after ten new people in a day, and the tenth alert says so", async () => {
      const today = new Date(new Date().setUTCHours(0, 0, 0, 0));
      await people(8, { createdAt: today });
      // Neither yesterday's people nor those from the request form count.
      await prisma.subscriber.updateMany({ where: { email: "p0@example.com" }, data: { createdAt: new Date(today.getTime() - 1) } });
      await prisma.subscriber.updateMany({ where: { email: "p1@example.com" }, data: { source: "oferta" } });
      for (const name of ["a", "b", "c", "d", "e", "f"]) {
        await arrive({ email: `${name}@example.com` });
      }
      expect(alerts()).toHaveLength(4);
      expect(alerts().map((mail) => mail.text.includes("Njoftimi i fundit për sot"))).toEqual([false, false, false, true]);
    });

    it("still delivers the list when the alert fails, and logs no address", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      resend.send.mockImplementation(async (mail: { to: string }) => (mail.to === OWNER ? fail("validation_error") : ok));
      await arrive();
      expect(await row()).toMatchObject({ step: 1, listRequestedAt: null });
      expect(JSON.stringify(log.mock.calls)).toContain("validation_error");
      expect(JSON.stringify(log.mock.calls)).not.toContain("@");
      log.mockRestore();
    });

    it("tries again when Resend gets requests too fast", async () => {
      let refused = 0;
      resend.send.mockImplementation(async (mail: { to: string }) => (mail.to === OWNER && !refused++ ? fail("rate_limit_exceeded") : ok));
      await arrive();
      expect(alerts()).toHaveLength(2);
    });
  });

  it("waits and asks again when Resend gets requests too fast, and stops only when that goes on", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    resend.send.mockResolvedValueOnce(fail("rate_limit_exceeded"));
    await join({ consent: true });
    expect(await row()).toMatchObject({ step: 1, listRequestedAt: null });
    const keys = resend.send.mock.calls.map(([, options]) => options.idempotencyKey);
    expect(keys).toHaveLength(2);
    expect(keys[0]).toBe(keys[1]);

    const { nextSendAt } = await row();
    resend.send.mockResolvedValue(fail("rate_limit_exceeded"));
    expect(await run(day(2))).toEqual({ sent: 0, stopped: "rate_limit_exceeded" });
    expect(await row()).toMatchObject({ step: 1, nextSendAt });

    process.env.RESEND_LIST_SEGMENT_ID = "seg1";
    resend.create.mockResolvedValueOnce(fail("rate_limit_exceeded"));
    resend.update.mockResolvedValueOnce(fail("rate_limit_exceeded"));
    expect(await contacts.syncContact((await row()).id, 0)).toBe("synced");
    log.mockRestore();
  });

  it("keeps an email that could not be prepared", async () => {
    await people(1, { marketingConsent: true, step: 1, nextSendAt: day(1), tokenEnc: "unreadable" });
    const secret = process.env.BOOKING_LINK_SECRET;
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    process.env.BOOKING_LINK_SECRET = "";
    vi.stubEnv("NODE_ENV", "production");
    const result = await run(day(2));
    vi.unstubAllEnvs();
    if (secret === undefined) delete process.env.BOOKING_LINK_SECRET;
    else process.env.BOOKING_LINK_SECRET = secret;
    log.mockRestore();
    expect(result).toEqual({ sent: 0, stopped: "not_prepared" });
    expect(resend.send).not.toHaveBeenCalled();
    expect(await prisma.subscriber.findFirstOrThrow()).toMatchObject({ step: 1, nextSendAt: day(1) });
  });

  it("stores where the box was ticked, also for someone already on the list", async () => {
    await join({ source: "footer" });
    expect(await row()).toMatchObject({ source: "footer", consentSource: null });
    await subs.recordRequest({ email: address, consent: true });
    expect(await row()).toMatchObject({ source: "footer", consentSource: "oferta" });
    expect(await admin.listCsv()).toContain("pranoi_te");
  });

  it("still syncs unsubscribes when the email run fails", async () => {
    process.env.RESEND_LIST_SEGMENT_ID = "seg1";
    await people(1, { marketingConsent: true, step: 1, unsubscribedAt: day(1), syncPending: true });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const raw = vi.spyOn(prisma, "$executeRaw").mockRejectedValue(new Error("connection lost"));
    await maint.runMaintenance();
    raw.mockRestore();
    log.mockRestore();
    expect(resend.update).toHaveBeenCalledWith({ email: "p0@example.com", unsubscribed: true });
  });

  it("stops the sequence for a request that was saved but not noted at the time", async () => {
    const request = (email: string, createdAt: Date) =>
      prisma.serviceRequest.create({ data: { ...REQUEST, publicTokenHash: `${email}-${+createdAt}`, email, createdAt } });
    await people(2, { marketingConsent: true, step: 1, nextSendAt: day(1), createdAt: start });
    await request(" P0@Example.com", day(1));
    await request("p1@example.com", day(-5)); // before joining the list
    expect((await run(day(2))).sent).toBe(1);
    expect(resend.send.mock.calls[0][0].to).toBe("p1@example.com");
    expect(await prisma.subscriber.findUniqueOrThrow({ where: { email: "p0@example.com" } })).toMatchObject({ convertedAt: day(1), nextSendAt: null, step: 1 });
  });

  it("sends at most 50 emails per run and leaves the queue alone without an API key", async () => {
    await people(55, { marketingConsent: true, step: 1, nextSendAt: day(1) });
    delete process.env.RESEND_API_KEY;
    expect(await run(day(2))).toMatchObject({ sent: 0 });
    expect(await prisma.subscriber.count({ where: { step: 1 } })).toBe(55);
    process.env.RESEND_API_KEY = "re_test";
    expect((await run(day(2))).sent).toBe(50);
    expect((await run(day(2))).sent).toBe(5);
  });

  it("tells Resend about consent and unsubscribes, and retries what failed", async () => {
    process.env.RESEND_LIST_SEGMENT_ID = "seg_1";
    const id = await join({ consent: true });
    await contacts.syncContact(id);
    expect(resend.update).toHaveBeenLastCalledWith({ email: "ana.test@example.com", unsubscribed: false });
    expect((await row()).syncPending).toBe(false);

    resend.update.mockResolvedValueOnce(fail("internal_server_error"));
    await subs.unsubscribe(tokens.decryptToken((await row()).tokenEnc)!, day(1));
    await contacts.syncContact(id);
    expect((await row()).syncPending).toBe(true);
    await contacts.syncPendingContacts();
    expect(resend.update).toHaveBeenLastCalledWith({ email: "ana.test@example.com", unsubscribed: true });
    expect((await row()).syncPending).toBe(false);
  });

  it("sends Resend the newest state when it changes during the call", async () => {
    process.env.RESEND_LIST_SEGMENT_ID = "seg_1";
    const id = await join({ consent: true });
    const token = tokens.decryptToken((await row()).tokenEnc)!;
    // The unsubscribe is recorded and synced completely while the first call is still open.
    resend.create.mockImplementationOnce(async () => {
      await subs.unsubscribe(token, day(1));
      await contacts.syncContact(id);
      return ok;
    });
    await contacts.syncContact(id);
    expect(resend.update).toHaveBeenLastCalledWith({ email: "ana.test@example.com", unsubscribed: true });
    expect((await row()).syncPending).toBe(false);
  });

  it("marks the contact for another try when a call fails after the state changed", async () => {
    process.env.RESEND_LIST_SEGMENT_ID = "seg_1";
    const id = await join({ consent: true });
    const token = tokens.decryptToken((await row()).tokenEnc)!;
    resend.create.mockImplementationOnce(async () => {
      await subs.unsubscribe(token, day(1));
      await contacts.syncContact(id);
      resend.update.mockResolvedValueOnce(fail("application_error"));
      return ok;
    });
    expect(await contacts.syncContact(id)).toBe("failed");
    expect((await row()).syncPending).toBe(true);
  });

  it("removes the contact when the person was deleted during the call", async () => {
    process.env.RESEND_LIST_SEGMENT_ID = "seg_1";
    const id = await join({ consent: true });
    resend.create.mockImplementationOnce(async () => {
      await prisma.subscriber.delete({ where: { id } });
      return ok;
    });
    await contacts.syncContact(id);
    expect(resend.remove).toHaveBeenCalledWith({ email: "ana.test@example.com" });
  });

  it("never gives Resend a person who did not tick the box", async () => {
    process.env.RESEND_LIST_SEGMENT_ID = "seg_1";
    await join();
    await contacts.syncPendingContacts();
    expect(resend.create).not.toHaveBeenCalled();
  });

  it("stops writing to an address that Resend reports, unless consent is newer than the event", async () => {
    await join({ consent: true }, day(1));
    await subs.stopByEmail(["ana.test@example.com"], day(0));
    expect((await row()).unsubscribedAt).toBeNull();
    await subs.stopByEmail(["ANA.test@example.com", "tjeter@example.com"], day(2));
    expect(await row()).toMatchObject({ nextSendAt: null, unsubscribedAt: day(2) });
  });

  it("writes no email address to the log when sending or syncing fails", async () => {
    const logs = (["log", "info", "warn", "error"] as const).map((k) => vi.spyOn(console, k).mockImplementation(() => {}));
    process.env.RESEND_LIST_SEGMENT_ID = "seg_1";
    for (const fn of Object.values(resend)) fn.mockResolvedValue(fail("validation_error"));
    const id = await join({ consent: true });
    await contacts.syncContact(id);
    resend.send.mockRejectedValue(new Error("could not reach ana.test@example.com"));
    await run(day(1));
    const text = logs.flatMap((l) => l.mock.calls.flat()).join(" ");
    expect(text).not.toBe("");
    expect(text).not.toContain("@");
    logs.forEach((l) => l.mockRestore());
  });

  it("counts people by state and by source and ad", async () => {
    await subs.signUp({ email: "a@example.com", consent: true, source: "footer", utmSource: "meta", utmContent: "video-1" }, start);
    await subs.signUp({ email: "b@example.com", consent: false, source: "footer", utmSource: "meta", utmContent: "video-1" }, start);
    await subs.signUp({ email: "c@example.com", consent: true, source: "popup" }, start);
    await prisma.subscriber.update({ where: { email: "c@example.com" }, data: { unsubscribedAt: start } });
    const { groups, ...totals } = await admin.listOverview();
    expect(totals).toEqual({ all: 3, consenting: 1, unsubscribed: 1, converted: 0, waiting: 2 });
    await send.sendList((await prisma.subscriber.findUniqueOrThrow({ where: { email: "a@example.com" } })).id, start, fast);
    expect((await admin.listOverview()).waiting).toBe(1);
    expect(groups.map((g) => [g.source, g.utmSource, g.utmContent, g._count._all, g._count.unsubscribedAt])).toEqual([
      ["footer", "meta", "video-1", 2, 0],
      ["popup", null, null, 1, 1],
    ]);
  });

  it("exports everyone without the unsubscribe tokens", async () => {
    await join({ consent: true });
    const { tokenHash, tokenEnc } = await row();
    const csv = await admin.listCsv();
    expect(csv.trim().split("\r\n")).toHaveLength(2);
    expect(csv).toContain("ana.test@example.com,true,");
    expect(csv).not.toContain(tokenHash);
    expect(csv).not.toContain(tokenEnc);
  });

  it("deletes a person here even when Resend does not answer, and says so", async () => {
    await join({ consent: true });
    resend.remove.mockResolvedValueOnce(fail("application_error"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await admin.deletePerson(address)).toBe("deleted-here");
    expect(JSON.stringify(log.mock.calls)).not.toContain("example.com");
    log.mockRestore();
    expect(await prisma.subscriber.count()).toBe(0);
    expect(await admin.deletePerson(address)).toBe("not-found");
    await join();
    expect(await admin.deletePerson("  ANA.test@example.com")).toBe("deleted");
    expect(await admin.deletePerson("")).toBe("not-found");
  });
});
