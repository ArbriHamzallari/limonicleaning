// Owner alerts for booking requests, reusing the existing channels (Resend email, optional
// WhatsApp Cloud API template to the OWNER only). Delivery status is stored apart from the
// booking status: a failed email never changes a request. Customers receive nothing
// automatically; the owner shares their status link by hand (see docs/booking-system.md).
import { createHash } from "node:crypto";
import { Resend } from "resend";
import type { Lead, Prisma, Proposal, ServiceRequest } from "@prisma/client";
import { prisma } from "../prisma";
import { siteUrl } from "../seo";
import { sendLeadWhatsApp } from "../notify";
import { timingLabel } from "../offer/questions";
import { services, type ServiceKey } from "./catalog";
import { describeDate, latestProposal, priceText, snapshotOf } from "./requests";

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const text = (e: unknown) => (e instanceof Error ? e.message : String(e)).replace(/\s+/g, " ").slice(0, 200);

async function sendEmail(subject: string, rows: [string, string][], link: string, onceKey?: string): Promise<"sent" | "skipped"> {
  const { RESEND_API_KEY: key, EMAIL_TO: to, EMAIL_FROM: from } = process.env;
  if (!key || !to || !from) return "skipped";
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;color:#000000">
    <p><a href="${esc(link)}" style="display:inline-block;background:#000000;color:#FFFFFF;padding:12px 20px;text-decoration:none;font-weight:bold">Hap kërkesën</a></p>
    <table cellpadding="6">${rows.map(([k, v]) => `<tr><td style="color:#4A4A4A;vertical-align:top">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>
    <p style="color:#4A4A4A">Kërkesë, jo rezervim: konfirmohet vetëm pasi ta miratoni.</p></div>`;
  const body = [...rows.map(([k, v]) => `${k}: ${v}`), "", link].join("\n");
  // Resend drops a repeat with the same key (24 h). The content is part of the key because a key
  // reused with different content is refused, and a refused alert would be a missed one.
  const idempotencyKey = onceKey && `${onceKey}/${createHash("sha256").update(`${subject}\n${body}`).digest("hex").slice(0, 16)}`;
  const { error } = await new Resend(key).emails.send({ from, to, subject, html, text: body }, idempotencyKey ? { idempotencyKey } : undefined);
  if (error) throw Object.assign(new Error(`Resend: ${error.message}`), { name: error.name });
  return "sent";
}

const optionalRow = (label: string, value: string | null): [string, string][] => (value ? [[label, value]] : []);

function alertRows(r: ServiceRequest & { proposals: Proposal[]; media: unknown[] }, label: string): [string, string][] {
  const snap = snapshotOf(latestProposal(r));
  return [
    // First, so the urgent ones are answered first and the ad that brought them is visible.
    ...optionalRow("Kur i duhet", timingLabel(r.timing)),
    ...optionalRow("Reklama", r.utmContent),
    ["Shërbimi", label],
    ["Emri", r.name],
    ["Telefoni", r.phone],
    ["Zona", r.area ?? "-"],
    ["Data", describeDate(snap.date)],
    ...optionalRow("Email", r.email),
    ["Çmimi", priceText(snap.price)],
    ["Foto/video", String(r.media.length)],
  ];
}

/** After this long, an alert still marked "sending" was cut off (the server stopped mid-way). */
export const ALERT_TIMEOUT_MS = 10 * 60000;

/**
 * Requests the owner was never told about: the alert never started, was cut off, or failed on
 * every channel. One delivered channel is enough, and "skipped" (nothing set up) is not a failure.
 */
export function alertUndelivered(now: Date): Prisma.ServiceRequestWhereInput {
  return {
    emailSentAt: null,
    whatsappSentAt: null,
    OR: [
      { notifyStatus: null },
      { notifyStatus: "sending", updatedAt: { lt: new Date(now.getTime() - ALERT_TIMEOUT_MS) } },
      { notifyStatus: { contains: ":failed" } },
    ],
  };
}

/** True for one caller at a time and never after a delivery, so a retried submission can't alert twice. */
async function claimAlert(requestId: string, now: Date): Promise<boolean> {
  try {
    const { count } = await prisma.serviceRequest.updateMany({ where: { AND: [{ id: requestId }, alertUndelivered(now)] }, data: { notifyStatus: "sending" } });
    return count === 1;
  } catch {
    // The request is saved, so alert anyway: a possible second alert is better than none.
    console.error(`[booking:notify] could not claim the alert for ${requestId}`);
    return true;
  }
}

/**
 * Safe to call for every submission, retries included: it sends only while the owner has not been
 * told yet. Returns whether this call delivered the alert.
 */
export async function notifyOwnerNewRequest(requestId: string, now = new Date()): Promise<boolean> {
  if (!(await claimAlert(requestId, now))) return false;
  const link = `${siteUrl}/admin/kerkesa/${requestId}`;
  const r = await prisma.serviceRequest
    .findUnique({ where: { id: requestId }, include: { proposals: true, media: { where: { status: "ready" } } } })
    .catch(() => {
      console.error(`[booking:notify] could not read ${requestId}: alert sent with the link only`);
      return null;
    });
  const label = r ? (services[r.service as ServiceKey]?.label ?? r.service) : "";
  const timing = timingLabel(r?.timing);
  let rows: [string, string][] = [];
  try {
    if (r) rows = alertRows(r, label);
  } catch (e) {
    // A saved offer that can't be read must not stop the alert, nor the maintenance run that retries it.
    console.error(`[booking:notify] could not describe ${requestId}: alert sent with the link only (${e instanceof Error ? e.name : "unknown"})`);
  }
  const [email, whatsapp] = await Promise.allSettled([
    sendEmail(r ? `${timing ? `${timing}. ` : ""}Kërkesë e re për shqyrtim: ${label} (${r.name})` : "Kërkesë e re për shqyrtim", rows, link, `request-alert/${requestId}`),
    r ? sendLeadWhatsApp({ service: r.service, name: r.name, phone: r.phone } as Lead) : Promise.reject(new Error("request not read")),
  ]);
  const d = (n: string, x: PromiseSettledResult<"sent" | "skipped">) => (x.status === "fulfilled" ? `${n}:${x.value}` : `${n}:failed (${text(x.reason)})`);
  const sent = (x: PromiseSettledResult<"sent" | "skipped">) => x.status === "fulfilled" && x.value === "sent";
  await prisma.serviceRequest
    .update({
      where: { id: requestId },
      data: {
        // Left alone when not sent: an earlier delivery must stay on record.
        emailSentAt: sent(email) ? new Date() : undefined,
        whatsappSentAt: sent(whatsapp) ? new Date() : undefined,
        notifyStatus: `${d("email", email)}; ${d("whatsapp", whatsapp)}`,
      },
    })
    .catch(() => console.error(`[booking:notify] could not record result for ${requestId}`));
  return sent(email) || sent(whatsapp);
}

/** Customer accepted/declined/cancelled/replied: email the owner (best effort, logged on failure). */
export async function notifyOwnerUpdate(requestId: string, what: string): Promise<void> {
  try {
    const r = await prisma.serviceRequest.findUnique({ where: { id: requestId } });
    if (!r) return;
    const label = services[r.service as ServiceKey]?.label ?? r.service;
    await sendEmail(`${what}: ${label} (${r.name})`, [["Kërkesa", label], ["Klienti", r.name], ["Ngjarja", what]], `${siteUrl}/admin/kerkesa/${r.id}`);
  } catch (e) {
    console.error(`[booking:notify] update email failed for ${requestId}: ${e instanceof Error ? e.name : "unknown"}`);
  }
}

export async function sendOwnerDigest(lines: string[]): Promise<"sent" | "skipped"> {
  return sendEmail("Limoni: kërkesa që presin vëmendje", lines.map((l, i) => [String(i + 1), l] as [string, string]), `${siteUrl}/admin/kerkesa`);
}
