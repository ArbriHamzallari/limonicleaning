// Daily maintenance (GET /api/cron/kerkesa, Vercel Cron). Idempotent; safe to run by hand.
//  1. Send the owner alert for new requests whose alert failed, was cut off or never started.
//  2. Retry failed/pending Google Calendar syncs.
//  3. Detect manual edits/deletions of our calendar blocks (flag DRIFT, never change bookings).
//  4. Release pending holds older than BOOKING_SETTINGS.holdHours, only if the owner set it. The age
//     counts from when the time was held or the newest offer was sent, whichever is later.
//  5. Delete uploads never attached to a request (24 h).
//  6. Delete media of closed requests after MEDIA_RETENTION_DAYS, only if set.
//  7. Email the owner a digest of anything needing attention (stale holds, sync problems).
//  8. Send the list emails that are due and bring Resend's contacts up to date (docs/email-list.md).
//     Last, so that owner emails are never left without a place in the daily limit.
import { prisma } from "../prisma";
import { getBookingSettings } from "./settings";
import { calendarPending, checkDrift, syncCalendar } from "./calendar-sync";
import { releaseReservations } from "./reservations";
import { getStorage } from "./storage";
import { tzDate } from "./time";
import { sendDueListEmails } from "../list/send";
import { syncPendingContacts } from "../list/contacts";
import { ALERT_TIMEOUT_MS, alertUndelivered, notifyOwnerNewRequest, sendOwnerDigest } from "./notify-owner";
import { services, type ServiceKey } from "./catalog";

const OPEN = ["PENDING_REVIEW", "AWAITING_INFO", "AWAITING_CUSTOMER"] as const;

export async function runMaintenance(now = new Date()) {
  const s = getBookingSettings();
  const summary = { alerted: 0, retried: 0, drift: 0, expired: 0, draftsDeleted: 0, mediaDeleted: 0, attention: 0, digest: "skipped" as string, listSent: 0, listSynced: 0 };

  // Only requests the owner hasn't acted on, and not the ones whose own submission is still alerting.
  for (const r of await prisma.serviceRequest.findMany({
    where: { AND: [alertUndelivered(now), { status: "PENDING_REVIEW", createdAt: { lt: new Date(now.getTime() - ALERT_TIMEOUT_MS) } }] },
    orderBy: { createdAt: "asc" },
    take: 50,
    select: { id: true },
  })) {
    if (await notifyOwnerNewRequest(r.id, now)) summary.alerted++;
  }

  for (const r of await prisma.serviceRequest.findMany({ where: { calendarSync: { in: ["FAILED", "PENDING"] }, calendarAttempts: { lt: 20 } }, take: 50 })) {
    if ((await syncCalendar(r.id)) !== "failed") summary.retried++;
  }

  for (const r of await prisma.serviceRequest.findMany({ where: { calendarSync: "SYNCED", status: { in: [...OPEN, "CONFIRMED"] } }, take: 100 })) {
    try {
      if ((await checkDrift(r.id)) === "drift") summary.drift++;
    } catch {
      // Google unavailable: try again next run.
    }
  }

  if (s.holdHours) {
    const cutoff = new Date(now.getTime() - s.holdHours * 3600000);
    const expired = await prisma.serviceRequest.findMany({
      where: {
        status: { in: [...OPEN] },
        dateMode: "HELD",
        reservations: { some: { status: "held" }, none: { status: "held", createdAt: { gte: cutoff } } },
        proposals: { none: { createdAt: { gte: cutoff } } },
      },
      include: { reservations: { where: { status: "held" } } },
    });
    for (const r of expired) {
      if (!r.reservations.length) continue;
      const released = await prisma.$transaction(async (tx) => {
        // Accepted, approved, revised or cancelled since it was listed: that change wins.
        const { count } = await tx.serviceRequest.updateMany({
          where: { id: r.id, updatedAt: r.updatedAt },
          data: { dateMode: "PREFERRED", preferredDate: tzDate(r.reservations[0].startsAt), dateNote: "Mbajtja e datës përfundoi pa konfirmim.", ...calendarPending },
        });
        if (!count) return false;
        await releaseReservations(tx, r.id);
        await tx.requestEvent.create({ data: { requestId: r.id, actor: "sistemi", action: "hold_expired", detail: { holdHours: s.holdHours } } });
        return true;
      });
      if (!released) continue;
      await syncCalendar(r.id);
      summary.expired++;
    }
  }

  const storage = getStorage();
  const drafts = await prisma.requestMedia.findMany({ where: { requestId: null, createdAt: { lt: new Date(now.getTime() - 24 * 3600000) } } });
  for (const m of drafts) {
    if (storage) await (await storage).remove(m.storageKey).catch(() => {});
    await prisma.requestMedia.delete({ where: { id: m.id } });
    summary.draftsDeleted++;
  }

  const retention = Number(process.env.MEDIA_RETENTION_DAYS);
  if (retention > 0) {
    const old = await prisma.requestMedia.findMany({
      where: { request: { status: { in: ["DECLINED", "CANCELLED", "COMPLETED"] }, updatedAt: { lt: new Date(now.getTime() - retention * 86400000) } } },
    });
    for (const m of old) {
      if (storage) await (await storage).remove(m.storageKey).catch(() => {});
      await prisma.requestMedia.delete({ where: { id: m.id } });
      summary.mediaDeleted++;
    }
  }

  const stale = await prisma.serviceRequest.findMany({
    where: {
      OR: [
        { status: { in: [...OPEN] }, createdAt: { lt: new Date(now.getTime() - s.staleHoldAlertHours * 3600000) } },
        { calendarSync: { in: ["FAILED", "DRIFT"] } },
      ],
    },
    orderBy: { createdAt: "asc" },
    take: 30,
  });
  summary.attention = stale.length;
  if (stale.length) {
    const lines = stale.map((r) => {
      const label = services[r.service as ServiceKey]?.label ?? r.service;
      const sync = r.calendarSync === "FAILED" || r.calendarSync === "DRIFT" ? ` · kalendari: ${r.calendarSyncError ?? r.calendarSync}` : "";
      return `${label}, ${r.status}${r.dateMode === "HELD" ? ", datë e mbajtur" : ""}, që nga ${tzDate(r.createdAt)}${sync}`;
    });
    summary.digest = await sendOwnerDigest(lines).catch(() => "failed");
  }

  // Apart, so an unsubscribe still reaches Resend when the emails fail. Only the name is logged: a raw
  // database error can contain an address.
  const failed = (what: string) => (error: unknown) => {
    console.error(`${what} failed`, { error: error instanceof Error ? error.name : "unknown" });
    return null;
  };
  summary.listSent = (await sendDueListEmails(now).catch(failed("List run")))?.sent ?? 0;
  summary.listSynced = (await syncPendingContacts().catch(failed("List contact sync"))) ?? 0;
  return summary;
}
