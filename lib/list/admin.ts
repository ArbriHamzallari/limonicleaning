// What the owner sees and does on /admin/lista. Every caller checks requireAdmin() first.
import { prisma } from "../prisma";
import { removeContact } from "./contacts";
import { normalizeEmail } from "./subscribers";
import { toCsv } from "./csv";

const active = { marketingConsent: true, unsubscribedAt: null };

export async function listOverview() {
  const [all, consenting, unsubscribed, converted, waiting, groups] = await Promise.all([
    prisma.subscriber.count(),
    prisma.subscriber.count({ where: active }),
    prisma.subscriber.count({ where: { unsubscribedAt: { not: null } } }),
    prisma.subscriber.count({ where: { convertedAt: { not: null } } }),
    // Asked for the list and did not get it yet, also after the daily run gave up.
    prisma.subscriber.count({ where: { listRequestedAt: { not: null }, unsubscribedAt: null } }),
    prisma.subscriber.groupBy({
      by: ["source", "utmSource", "utmCampaign", "utmContent"],
      _count: { _all: true, unsubscribedAt: true, convertedAt: true },
      orderBy: { _count: { id: "desc" } },
      take: 100,
    }),
  ]);
  return { all, consenting, unsubscribed, converted, waiting, groups };
}

/** Every person on the list. Leaves out the unsubscribe token, which would let its holder act for them. */
export async function listCsv(): Promise<string> {
  const rows = await prisma.subscriber.findMany({ orderBy: { createdAt: "asc" }, omit: { tokenHash: true, tokenEnc: true } });
  return toCsv([
    ["email", "pranon_keshilla", "teksti_i_pranimit", "pranoi_me", "pranoi_te", "burimi", "utm_source", "utm_campaign", "utm_content", "email_e_fundit", "u_cregjistrua_me", "dergoi_kerkese_me", "u_regjistrua_me"],
    ...rows.map((r) => [
      r.email, r.marketingConsent, r.consentText, r.consentAt, r.consentSource, r.source, r.utmSource, r.utmCampaign, r.utmContent,
      r.step, r.unsubscribedAt, r.convertedAt, r.createdAt,
    ]),
  ]);
}

/**
 * Deletes a person who asked for it, here and at Resend. Our row goes first, so nothing more is sent
 * even when Resend does not answer. Cleaning requests are not touched.
 */
export async function deletePerson(email: string): Promise<"deleted" | "deleted-here" | "not-found"> {
  const address = normalizeEmail(email);
  if (!address) return "not-found";
  const { count } = await prisma.subscriber.deleteMany({ where: { email: address } });
  if (!count) return "not-found";
  return (await removeContact(address)) ? "deleted" : "deleted-here";
}
