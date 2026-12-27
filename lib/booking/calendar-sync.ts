// Mirrors a request's reservation into Google Calendar. The database is the truth: this
// function makes the calendar match it, never the other way round. Safe to call repeatedly
// (deterministic event id). Failures are recorded on the request for the owner to see and are
// retried by the maintenance job; they never undo a reservation already made in the database,
// and syncCalendar never throws: by the time it runs, the request is already saved.
import type { Prisma } from "@prisma/client";
import { prisma } from "../prisma";
import { siteUrl } from "../seo";
import { services, type ServiceKey } from "./catalog";
import { CalendarError, deleteEvent, eventIdFor, getEvent, isCalendarConfigured, upsertEvent } from "./google-calendar";

const ACTIVE = ["PENDING_REVIEW", "AWAITING_INFO", "AWAITING_CUSTOMER", "CONFIRMED"];

function summaryFor(status: string, service: ServiceKey) {
  const label = services[service]?.label ?? service;
  if (status === "CONFIRMED") return `Konfirmuar: ${label}`;
  if (status === "AWAITING_CUSTOMER") return `Në pritje të klientit: ${label}`;
  return `Në shqyrtim (pa konfirmuar): ${label}`;
}

/**
 * Written in the same transaction as any change the calendar must follow. If the sync then fails
 * without being able to record it, the request is still PENDING and maintenance picks it up.
 */
export const calendarPending = { calendarSync: "PENDING", calendarAttempts: 0 } as const;

const reason = (e: unknown) => (e instanceof CalendarError ? e.message : e instanceof Error ? e.name : "error").slice(0, 200);

type SyncResult = "synced" | "removed" | "not-needed" | "failed";

/**
 * Saves a result only if the request is still the version it was computed from. `updatedAt` moves
 * on every write, so a sync that was overtaken by a cancellation or an approval can't record itself.
 */
async function saveIfUnchanged(req: { id: string; updatedAt: Date }, data: Prisma.ServiceRequestUpdateManyMutationInput): Promise<boolean> {
  const { count } = await prisma.serviceRequest.updateMany({ where: { id: req.id, updatedAt: req.updatedAt }, data });
  return count === 1;
}

export async function syncCalendar(requestId: string): Promise<SyncResult> {
  try {
    // Overtaken while talking to Google: do it again from the current state, so the last word
    // in the calendar is always the newest one.
    for (let attempt = 0; attempt < 3; attempt++) {
      const result = await syncOnce(requestId);
      if (result !== "changed") return result;
    }
    throw new CalendarError("Kërkesa po ndryshonte gjatë sinkronizimit");
  } catch (error) {
    // Only the reason is logged: database errors can quote names and phone numbers.
    console.error(`[booking:calendar] sync failed for ${requestId}: ${reason(error)}`);
    try {
      await prisma.serviceRequest.update({
        where: { id: requestId },
        data: { calendarSync: "FAILED", calendarSyncError: reason(error), calendarAttempts: { increment: 1 } },
      });
      await prisma.requestEvent.create({
        data: { requestId, actor: "sistemi", action: "calendar_sync_failed", detail: { error: reason(error) } },
      });
    } catch (e) {
      console.error(`[booking:calendar] could not record the failure for ${requestId}: ${reason(e)}`);
    }
    return "failed";
  }
}

async function syncOnce(requestId: string): Promise<SyncResult | "changed"> {
  const req = await prisma.serviceRequest.findUnique({ where: { id: requestId }, include: { reservations: true } });
  if (!req) return "not-needed";
  const reservations = req.reservations.filter((r) => r.status !== "released");
  const active = reservations.length > 0 && ACTIVE.includes(req.status);

  if (!isCalendarConfigured()) {
    // A block written earlier still has to be removed once the calendar is connected again.
    const owed = active || (req.status !== "COMPLETED" && !!req.calendarEventId);
    const outcome = {
      calendarSync: owed ? "FAILED" : "NOT_NEEDED",
      calendarSyncError: owed ? "Google Calendar nuk është lidhur" : null,
    } as const;
    // Nothing new to record on a daily retry: a write would move `updatedAt`, which media retention
    // uses as the closing date.
    const known = req.calendarSync === outcome.calendarSync && req.calendarSyncError === outcome.calendarSyncError;
    if (!known && !(await saveIfUnchanged(req, outcome))) return "changed";
    return owed ? "failed" : "not-needed";
  }

  if (active) {
    const start = new Date(Math.min(...reservations.map((r) => r.startsAt.getTime())));
    const end = new Date(Math.max(...reservations.map((r) => r.jobEndsAt.getTime())));
    const id = await upsertEvent({
      requestId,
      summary: summaryFor(req.status, req.service as ServiceKey),
      // No customer data or media here: only a link to the protected owner page.
      description: `Kërkesë nga limonicleaning.com. Detajet: ${siteUrl}/admin/kerkesa/${requestId}`,
      start,
      end,
    });
    const saved = await saveIfUnchanged(req, {
      calendarEventId: id,
      calendarSync: "SYNCED",
      calendarSyncError: null,
      calendarSyncedAt: new Date(),
      calendarAttempts: 0,
    });
    return saved ? "synced" : "changed";
  }

  // A finished job keeps its block as a record. Otherwise, a block can exist without its id saved
  // here (the write after Google's answer failed), so any request that ever had a reservation is
  // cleaned up by its deterministic id.
  const remove = req.status !== "COMPLETED" && (req.calendarEventId || req.reservations.length > 0);
  if (remove) await deleteEvent(req.calendarEventId ?? eventIdFor(requestId));
  const saved = await saveIfUnchanged(req, {
    ...(remove ? { calendarEventId: null } : {}),
    calendarSync: "NOT_NEEDED",
    calendarSyncError: null,
    calendarSyncedAt: new Date(),
    calendarAttempts: 0,
  });
  if (!saved) return "changed";
  return req.status === "COMPLETED" ? "not-needed" : "removed";
}

/**
 * Manual edits in Google Calendar never change a booking. If our event was deleted or moved
 * by hand, the request is flagged DRIFT so the owner decides (re-sync = put it back to the
 * agreed time; or reschedule through the website, which asks the customer).
 */
export async function checkDrift(requestId: string): Promise<"ok" | "drift" | "skipped"> {
  const req = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
    include: { reservations: { where: { status: { not: "released" } } } },
  });
  if (!req?.calendarEventId || req.calendarSync !== "SYNCED" || !isCalendarConfigured() || !req.reservations.length) return "skipped";
  const expectedStart = Math.min(...req.reservations.map((r) => r.startsAt.getTime()));
  const expectedEnd = Math.max(...req.reservations.map((r) => r.jobEndsAt.getTime()));
  const e = await getEvent(eventIdFor(requestId));
  let problem: string | null = null;
  if (!e || e.status === "cancelled") problem = "Blloku në Google Calendar u fshi me dorë";
  else if (e.start?.getTime() !== expectedStart || e.end?.getTime() !== expectedEnd) problem = "Blloku në Google Calendar u zhvendos me dorë";
  if (!problem) return "ok";
  // The request changed while Google was asked: its own sync is on the way, so there is no drift to report.
  if (!(await saveIfUnchanged(req, { calendarSync: "DRIFT", calendarSyncError: problem }))) return "skipped";
  await prisma.requestEvent.create({ data: { requestId, actor: "sistemi", action: "calendar_drift", detail: { problem } } });
  return "drift";
}
