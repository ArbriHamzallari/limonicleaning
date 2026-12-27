// Who is on the email list and what they agreed to (docs/email-list.md). This table decides who gets
// an email; Resend only receives a copy (contacts.ts). Never log an address or a token here.
import { Prisma } from "@prisma/client";
import { prisma } from "../prisma";
import { encryptToken, hashToken, looksLikeToken, newToken } from "../booking/tokens";
import { listConsentText, type ListFormSource, type ListSource } from "./consent";

const DAY_MS = 24 * 3600 * 1000;
/** The list is sent again at most once in this time, so the form can't be used to flood an address. */
const RESEND_AFTER_MS = DAY_MS;

/** Days from email N to email N+1: day 0, 2, 5, 9 and 14. */
const GAP_DAYS: Record<number, number> = { 1: 2, 2: 3, 3: 4, 4: 5 };

/** When the email after number `step` is due, or null when there is none. Midnight UTC, because the
 *  daily run at 06:00 UTC must find it on that day whatever the hour of the sign-up. */
export function nextAfter(step: number, now: Date): Date | null {
  const gap = GAP_DAYS[step];
  return gap ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + gap)) : null;
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

type Ad = { utmSource?: string; utmCampaign?: string; utmContent?: string };

/** Finds or creates the row, and says which. Source and ad stay those of the first visit. */
async function findOrCreate(email: string, source: ListSource, ad: Ad) {
  const found = await prisma.subscriber.findUnique({ where: { email } });
  if (found) return { row: found, isNew: false };
  const token = newToken();
  try {
    const row = await prisma.subscriber.create({
      data: {
        email,
        source,
        utmSource: ad.utmSource,
        utmCampaign: ad.utmCampaign,
        utmContent: ad.utmContent,
        tokenHash: hashToken(token),
        tokenEnc: encryptToken(token),
      },
    });
    return { row, isNew: true };
  } catch (e) {
    // Another sign-up with the same address won the race.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { row: await prisma.subscriber.findUniqueOrThrow({ where: { email } }), isNew: false };
    }
    throw e;
  }
}

/** Records a tick. Consent already in force keeps its first time; after an unsubscribe a new tick counts as new consent. */
async function giveConsent(id: string, source: ListSource, now: Date) {
  await prisma.subscriber.updateMany({
    where: { id, OR: [{ marketingConsent: false }, { unsubscribedAt: { not: null } }] },
    data: { marketingConsent: true, consentText: listConsentText, consentAt: now, consentSource: source, unsubscribedAt: null, syncPending: true },
  });
}

/** Someone asked for the list. Sending happens in send.ts; this only records what is wanted. `isNew` is for the
 *  owner's alert and must not reach the visitor: it tells who is on the list. */
export async function signUp(input: { email: string; consent: boolean; source: ListFormSource } & Ad, now = new Date()): Promise<{ id: string; isNew: boolean }> {
  const { row: { id }, isNew } = await findOrCreate(normalizeEmail(input.email), input.source, input);
  if (input.consent) await giveConsent(id, input.source, now);

  // An address that unsubscribed gets nothing until the box is ticked again.
  await prisma.subscriber.updateMany({
    where: { id, unsubscribedAt: null, OR: [{ listSentAt: null }, { listSentAt: { lte: new Date(now.getTime() - RESEND_AFTER_MS) } }] },
    data: { listRequestedAt: now },
  });

  if (input.consent) {
    // Continues after the last email this person received. Step 0 is scheduled when the list goes out.
    const { step } = await prisma.subscriber.findUniqueOrThrow({ where: { id }, select: { step: true } });
    const nextSendAt = nextAfter(step, now);
    if (nextSendAt) {
      await prisma.subscriber.updateMany({
        where: { id, step, marketingConsent: true, unsubscribedAt: null, convertedAt: null, nextSendAt: null },
        data: { nextSendAt },
      });
    }
  }
  return { id, isNew };
}

/** One click in an email. True when the link belongs to someone, also on a second click. */
export async function unsubscribe(token: string, now = new Date()): Promise<boolean> {
  if (!looksLikeToken(token)) return false;
  const row = await prisma.subscriber.findUnique({ where: { tokenHash: hashToken(token) }, select: { id: true } });
  if (!row) return false;
  await prisma.subscriber.updateMany({
    where: { id: row.id, unsubscribedAt: null },
    data: { unsubscribedAt: now, nextSendAt: null, listRequestedAt: null, syncPending: true },
  });
  return true;
}

/** The row behind an unsubscribe link, for the page. Never returns the address. */
export async function findByToken(token: string): Promise<{ id: string; unsubscribed: boolean } | null> {
  if (!looksLikeToken(token)) return null;
  const row = await prisma.subscriber.findUnique({ where: { tokenHash: hashToken(token) }, select: { id: true, unsubscribedAt: true } });
  return row && { id: row.id, unsubscribed: row.unsubscribedAt !== null };
}

/** A cleaning request arrived with this email: the sequence stops. A tick on the request is stored as
 *  consent for later notifications. Returns the row id when there is one. */
export async function recordRequest(input: { email: string; consent: boolean } & Ad, now = new Date()): Promise<string | null> {
  const email = normalizeEmail(input.email);
  const row = input.consent ? (await findOrCreate(email, "oferta", input)).row : await prisma.subscriber.findUnique({ where: { email } });
  if (!row) return null;
  if (input.consent) await giveConsent(row.id, "oferta", now);
  await prisma.subscriber.update({ where: { id: row.id }, data: { convertedAt: row.convertedAt ?? now, nextSendAt: null } });
  return row.id;
}

/** Stops the sequence for requests that were saved while recordRequest failed. A tick on such a request
 *  is lost: it was stored nowhere else. */
export async function noteMissedRequests(): Promise<void> {
  await prisma.$executeRaw`
    UPDATE "subscribers" s SET "convertedAt" = r."first", "nextSendAt" = NULL
    FROM (SELECT s2."id", min(q."createdAt") AS "first" FROM "subscribers" s2
          JOIN "service_requests" q ON lower(btrim(q."email")) = s2."email" AND q."createdAt" > s2."createdAt"
          WHERE s2."marketingConsent" AND s2."convertedAt" IS NULL GROUP BY s2."id") r
    WHERE s."id" = r."id" AND s."convertedAt" IS NULL`;
}

/** Resend reported an unsubscribe, a permanent bounce or a complaint. An event older than the current
 *  consent is ignored: Resend can deliver events late, after the person has ticked the box again. */
export async function stopByEmail(emails: string[], eventTime: Date): Promise<void> {
  await prisma.subscriber.updateMany({
    where: {
      email: { in: emails.map(normalizeEmail) },
      unsubscribedAt: null,
      OR: [{ consentAt: null }, { consentAt: { lte: eventTime } }],
    },
    data: { unsubscribedAt: eventTime, nextSendAt: null, listRequestedAt: null, syncPending: true },
  });
}
