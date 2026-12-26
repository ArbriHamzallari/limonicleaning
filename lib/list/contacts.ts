// Keeps Resend's contact list equal to ours, for the notifications the owner writes in Resend
// Broadcasts. Only people who ticked the box are ever added. Needs RESEND_LIST_SEGMENT_ID and an API
// key with full access; until both exist, rows stay marked and are sent over later.
import type { Subscriber } from "@prisma/client";
import type { Resend } from "resend";
import { prisma } from "../prisma";
import { errorName, pause, resendClient, stopsRun, withinRateLimit } from "./resend";

type Result = "synced" | "skipped" | "failed" | "stop";
type ApiError = { name: string; statusCode?: number | null };

function failed(e: ApiError): Result {
  console.error("List contact sync failed", { error: e.name });
  return stopsRun(e) ? "stop" : "failed";
}

/** Writes one state to Resend. Null when it worked. */
async function push({ email, unsubscribedAt }: Subscriber, client: Resend, segmentId: string, waitMs?: number): Promise<Result | null> {
  try {
    if (unsubscribedAt) {
      const { error } = await withinRateLimit(() => client.contacts.update({ email, unsubscribed: true }), waitMs);
      return error && error.name !== "not_found" ? failed(error) : null;
    }
    const created = await withinRateLimit(() => client.contacts.create({ email, unsubscribed: false, segments: [{ id: segmentId }] }), waitMs);
    if (created.error && stopsRun(created.error)) return failed(created.error);
    // A contact that already existed keeps its old state, so set it explicitly.
    const updated = await withinRateLimit(() => client.contacts.update({ email, unsubscribed: false }), waitMs);
    if (updated.error) return failed(updated.error);
    if (created.error) {
      const added = await withinRateLimit(() => client.contacts.segments.add({ email, segmentId }), waitMs);
      if (added.error) return failed(added.error);
    }
    return null;
  } catch (e) {
    console.error("List contact sync failed", { error: errorName(e) });
    return "failed";
  }
}

export async function syncContact(id: string, waitMs?: number): Promise<Result> {
  const client = resendClient();
  const segmentId = process.env.RESEND_LIST_SEGMENT_ID;
  if (!client || !segmentId) return "skipped";
  let row = await prisma.subscriber.findUnique({ where: { id } });
  if (!row?.syncPending) return "skipped";

  // The state can change while Resend answers, and a second sync can finish first. The last call must
  // carry the newest state, so send again until nothing changed in between.
  for (let round = 0; round < 3; round++) {
    const { email, unsubscribedAt, consentAt } = row;
    const problem = row.marketingConsent ? await push(row, client, segmentId, waitMs) : null;
    const { count } = await prisma.subscriber.updateMany({ where: { id, unsubscribedAt, consentAt }, data: { syncPending: problem !== null } });
    if (count) return problem ?? "synced";
    row = await prisma.subscriber.findUnique({ where: { id } });
    if (!row) {
      await removeContact(email);
      return "synced";
    }
    await prisma.subscriber.updateMany({ where: { id }, data: { syncPending: true } });
    if (problem) return problem;
  }
  return "failed";
}

/** The daily retry, unsubscribes first. */
export async function syncPendingContacts({ limit = 30, pauseMs = 300 } = {}): Promise<number> {
  const rows = await prisma.subscriber.findMany({
    where: { syncPending: true },
    orderBy: [{ unsubscribedAt: { sort: "desc", nulls: "last" } }, { createdAt: "asc" }],
    take: limit,
    select: { id: true },
  });
  let synced = 0;
  for (const [i, { id }] of rows.entries()) {
    if (i) await pause(pauseMs);
    const result = await syncContact(id);
    if (result === "synced") synced++;
    if (result === "stop" || (result === "skipped" && i === 0)) break;
  }
  return synced;
}

/** Deletes the contact at Resend. False when it could not be confirmed, so the owner deletes it there. */
export async function removeContact(email: string): Promise<boolean> {
  const client = resendClient();
  if (!client) return false;
  try {
    const { error } = await withinRateLimit(() => client.contacts.remove({ email }));
    if (!error || error.name === "not_found") return true;
    console.error("List contact removal failed", { error: error.name });
  } catch (e) {
    console.error("List contact removal failed", { error: errorName(e) });
  }
  return false;
}
