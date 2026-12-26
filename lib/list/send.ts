// Sends the list (at once) and the sequence (daily run). Every email is claimed in the database before
// it is sent, so two runs at the same time never send it twice (docs/email-list.md).
import type { Subscriber } from "@prisma/client";
import type { Resend } from "resend";
import { prisma } from "../prisma";
import { business } from "../business";
import { decryptToken, encryptToken, hashToken, newToken } from "../booking/tokens";
import { LIST_EMAIL_COUNT, renderListEmail } from "./emails";
import { errorName, outcomeUnknown, pause, resendClient, stopsRun, withinRateLimit } from "./resend";
import { nextAfter, noteMissedRequests } from "./subscribers";

const DAY_MS = 24 * 3600 * 1000;
/** Resend's free plan allows 100 emails a day, and the owner's request alerts must fit in it too. */
export const LIST_RUN_LIMIT = 60;
/** A list that could not be sent is tried again for this long, then dropped. */
const LIST_RETRY_MS = 3 * DAY_MS;
/** After this long a claimed list was cut off, not still being sent. */
const IN_FLIGHT_MS = 10 * 60 * 1000;
/** Lists sent right after a sign-up, per UTC day. With the daily run of 60 this leaves room for owner alerts. */
const INSTANT_LIMIT = 30;
/** Emails in a row without an answer after which Resend is considered down. */
const MAX_UNANSWERED = 3;

type Timing = { pauseMs?: number; retryMs?: number };

type Mail = Parameters<Resend["emails"]["send"]>[0];

type Outcome = { kind: "sent" | "unknown" | "refused" } | { kind: "stop"; error: string };

/** The token of the unsubscribe link. If the secret changed, the stored one can't be read: issue a new one. */
async function linkToken(row: Subscriber): Promise<string> {
  const token = decryptToken(row.tokenEnc);
  if (token) return token;
  const fresh = newToken();
  await prisma.subscriber.update({ where: { id: row.id }, data: { tokenHash: hashToken(fresh), tokenEnc: encryptToken(fresh) } });
  return fresh;
}

/** Sends one email. Without an answer it asks once more with the same key, which Resend never sends twice. */
async function deliver(row: Subscriber, n: number, idempotencyKey: string, retryMs = 1000): Promise<Outcome> {
  const client = resendClient();
  if (!client) return { kind: "stop", error: "missing_api_key" };
  let mail: Mail;
  try {
    mail = {
      from: process.env.LIST_EMAIL_FROM || `${business.name} <lista@limonicleaning.com>`,
      to: row.email,
      replyTo: business.email ?? undefined,
      ...renderListEmail(n, await linkToken(row)),
    };
  } catch (e) {
    // Nothing was sent, so the email must not count as sent.
    console.error("List email not prepared", { email: n, error: errorName(e) });
    return { kind: "stop", error: "not_prepared" };
  }
  const send = () => attempt(client, mail, n, idempotencyKey, retryMs);
  const first = await send();
  if (first.kind !== "unknown") return first;
  await pause(retryMs);
  const second = await send();
  // Only "sent" is certain now: the first attempt may have gone through.
  return second.kind === "sent" ? second : first;
}

async function attempt(client: Resend, mail: Mail, n: number, idempotencyKey: string, retryMs: number): Promise<Outcome> {
  try {
    const { error } = await withinRateLimit(() => client.emails.send(mail, { idempotencyKey }), retryMs);
    if (!error) return { kind: "sent" };
    // The message can contain the address, so only the name is logged.
    console.error("List email failed", { email: n, error: error.name });
    if (stopsRun(error)) return { kind: "stop", error: error.name };
    return { kind: outcomeUnknown(error) ? "unknown" : "refused" };
  } catch (e) {
    console.error("List email failed", { email: n, error: errorName(e) });
    return { kind: "unknown" };
  }
}

/** Sends the requested list. The request stays on the row until the email is sent, so the daily run
 *  picks up a failure or a cut-off attempt: this email was asked for, so a rare second copy is better
 *  than none. Null when there was nothing to send. */
export async function sendList(id: string, now = new Date(), { retryMs, instant }: Timing & { instant?: boolean } = {}): Promise<Outcome | null> {
  const row = await prisma.subscriber.findUnique({ where: { id } });
  if (!row?.listRequestedAt || row.unsubscribedAt) return null;
  // Claimed after the request: someone else is sending it, unless that was too long ago.
  if (row.listSentAt && row.listSentAt >= row.listRequestedAt && now.getTime() - row.listSentAt.getTime() < IN_FLIGHT_MS) return null;
  const step = Math.max(row.step, 1);
  const inSequence = row.marketingConsent && !row.convertedAt;
  const claim = await prisma.subscriber.updateMany({
    // Every value the decision used, so a change in between makes the claim fail.
    where: {
      id,
      listRequestedAt: row.listRequestedAt,
      listSentAt: row.listSentAt,
      step: row.step,
      nextSendAt: row.nextSendAt,
      marketingConsent: row.marketingConsent,
      convertedAt: row.convertedAt,
      unsubscribedAt: null,
    },
    data: { listSentAt: now, listInstantAt: instant ? now : undefined, step, nextSendAt: inSequence ? (row.nextSendAt ?? nextAfter(step, now)) : null },
  });
  if (!claim.count) return null;

  const outcome = await deliver(row, 1, `lista/${id}/${row.listRequestedAt.getTime()}`, retryMs);
  const mine = { id, listRequestedAt: row.listRequestedAt, listSentAt: now };
  if (outcome.kind === "sent") {
    await prisma.subscriber.updateMany({ where: mine, data: { listRequestedAt: null } });
  } else {
    await prisma.subscriber.updateMany({
      where: { ...mine, unsubscribedAt: null, convertedAt: row.convertedAt },
      data: { listSentAt: row.listSentAt, step: row.step, nextSendAt: row.nextSendAt },
    });
  }
  return outcome;
}

/** Right after a sign-up, up to a number per day; the daily run sends the rest. */
export async function sendListNow(id: string, now = new Date()): Promise<Outcome | null> {
  const configured = Number.parseInt(process.env.LIST_INSTANT_LIMIT ?? "", 10);
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const sentToday = await prisma.subscriber.count({ where: { listInstantAt: { gte: today } } });
  if (sentToday >= (configured >= 0 ? configured : INSTANT_LIMIT)) {
    console.warn("[lista] daily limit of immediate lists reached, left for the daily run");
    return null;
  }
  return sendList(id, now, { instant: true });
}

async function sendNext(id: string, now: Date, { retryMs }: Timing): Promise<Outcome | null> {
  const row = await prisma.subscriber.findUnique({ where: { id } });
  if (!row?.nextSendAt || row.nextSendAt > now || row.step < 1 || row.step >= LIST_EMAIL_COUNT) return null;
  const n = row.step + 1;
  const mayReceive = { marketingConsent: true, unsubscribedAt: null, convertedAt: null };
  const claim = await prisma.subscriber.updateMany({
    where: { id, step: row.step, nextSendAt: row.nextSendAt, ...mayReceive },
    data: { step: n, nextSendAt: nextAfter(n, now) },
  });
  if (!claim.count) return null;

  const outcome = await deliver(row, n, `lista/${id}/${n}`, retryMs);
  // Nobody asked for this particular email: without an answer it counts as sent, so it never arrives
  // twice, and a refused one is dropped. Only an email that a stopped run did not send is kept.
  if (outcome.kind === "stop") {
    await prisma.subscriber.updateMany({ where: { id, step: n, ...mayReceive }, data: { step: row.step, nextSendAt: row.nextSendAt } });
  }
  return outcome;
}

/** The daily run: lists that could not be sent first, then the sequence. */
export async function sendDueListEmails(now = new Date(), { pauseMs = 150, retryMs }: Timing = {}): Promise<{ sent: number; stopped?: string }> {
  await noteMissedRequests();
  if (!resendClient()) return { sent: 0, stopped: "missing_api_key" };
  const lists = await prisma.subscriber.findMany({
    where: { listRequestedAt: { gte: new Date(now.getTime() - LIST_RETRY_MS) }, unsubscribedAt: null },
    orderBy: { listRequestedAt: "asc" },
    take: LIST_RUN_LIMIT,
    select: { id: true },
  });
  const due = await prisma.subscriber.findMany({
    where: { marketingConsent: true, unsubscribedAt: null, convertedAt: null, nextSendAt: { lte: now }, step: { gte: 1, lt: LIST_EMAIL_COUNT } },
    orderBy: { nextSendAt: "asc" },
    take: LIST_RUN_LIMIT - lists.length,
    select: { id: true },
  });
  let sent = 0;
  let unanswered = 0;
  const jobs = [...lists.map((r) => () => sendList(r.id, now, { retryMs })), ...due.map((r) => () => sendNext(r.id, now, { retryMs }))];
  for (const [i, job] of jobs.entries()) {
    if (i) await pause(pauseMs);
    const outcome = await job();
    if (outcome?.kind === "sent") sent++;
    if (outcome?.kind === "stop") return { sent, stopped: outcome.error };
    if (outcome) unanswered = outcome.kind === "unknown" ? unanswered + 1 : 0;
    if (unanswered >= MAX_UNANSWERED) return { sent, stopped: "no_answer" };
  }
  return { sent };
}
