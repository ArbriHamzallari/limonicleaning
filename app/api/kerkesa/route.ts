import { NextResponse, after } from "next/server";
import { z } from "zod";
import { cleanAdValue } from "@/lib/attribution";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { normalizePhone } from "@/lib/phone";
import { CATALOG_VERSION, cleanPriorities, estimateFor, isServiceKey, validateAnswers } from "@/lib/booking/catalog";
import { findSubmitted, submitRequest } from "@/lib/booking/requests";
import { notifyOwnerNewRequest } from "@/lib/booking/notify-owner";
import { noteRequest } from "@/lib/list/after";
import { isValidYmd, tzDate } from "@/lib/booking/time";
import { looksLikeToken } from "@/lib/booking/tokens";
import { isPreferredDateInRange, preferredTimeValues } from "@/lib/booking/preferred-time";
import { optionalEmail } from "@/lib/booking/contact-fields";
import { timings } from "@/lib/offer/questions";

const MIN_FILL_MS = 3000;
const FAILED = "Kërkesa nuk u dërgua. Provoni përsëri ose na shkruani në WhatsApp.";
const PRICES_UPDATED =
  "Kërkesa nuk u dërgua: çmimet u përditësuan pasi e hapët këtë faqe. Rifreskoni faqen dhe plotësojeni përsëri, ose na shkruani në WhatsApp.";
/** Logs only the error name: raw Prisma errors can contain names and phone numbers. */
const logFailure = (error: unknown) => {
  console.error("[kerkesa] request failed:", error instanceof Error ? error.name : "unknown");
  return null;
};
/** Runs for a retry too: the first attempt may have died before its alert. Only one is ever sent.
 *  An email on the request ends the list sequence for that address, ticked box or not. */
function savedResponse(saved: { requestId: string; token: string; held: boolean }, demo: boolean, input: z.infer<typeof schema>) {
  if (!demo) after(() => notifyOwnerNewRequest(saved.requestId));
  const { email, listConsent: consent, utmSource, utmCampaign, utmContent } = input;
  if (!demo && email) after(() => noteRequest({ email, consent, utmSource, utmCampaign, utmContent }));
  return NextResponse.json({ ok: true, statusUrl: `/kerkesa/${saved.token}`, held: saved.held });
}
const zones = { tirane: "Tiranë", kamez: "Kamëz", durres: "Durrës", tjeter: "Tjetër" } as const;
// Dropped, never refused, when malformed: an ad link must not cost a request.
const adValue = (param: Parameters<typeof cleanAdValue>[0]) => z.unknown().optional().transform((v) => cleanAdValue(param, v));

const schema = z.object({
  service: z.string().refine(isServiceKey, "Zgjidhni shërbimin."),
  answers: z.record(z.string(), z.unknown()).default({}),
  priorities: z.unknown().optional(),
  note: z.string().trim().max(1500).optional(),
  name: z.string("Shkruani emrin.").trim().min(2, "Shkruani emrin me të paktën dy shkronja.").max(80),
  phone: z.string("Shkruani numrin.").transform((v, ctx) => {
    const n = normalizePhone(v);
    if (!n) ctx.addIssue({ code: "custom", message: "Numri nuk duket i saktë. Kontrolloni numrin dhe provoni përsëri." });
    return n ?? "";
  }),
  channel: z.enum(["WHATSAPP", "TELEFON"]).catch("WHATSAPP"),
  email: optionalEmail,
  /** The box for tips and offers by email. Anything but true is no, and never refuses the request. */
  listConsent: z.unknown().optional().transform((v) => v === true),
  zone: z.enum(["tirane", "kamez", "durres", "tjeter"], "Zgjidhni zonën."),
  areaDetail: z.string().trim().max(120).optional(),
  mediaIds: z.array(z.string().max(40)).max(8).default([]),
  draftKey: z.string().optional(),
  slot: z.object({ date: z.string(), time: z.string().regex(/^\d{2}:\d{2}$/) }).optional(),
  preferredDate: z.string().optional(),
  preferredTime: z.enum(preferredTimeValues).optional().catch(undefined),
  clientRequestId: z.string().regex(/^[A-Za-z0-9-]{8,64}$/).optional().catch(undefined),
  pagePath: z.string().max(200).startsWith("/").catch("/kerko-oferte"),
  utmSource: adValue("utm_source"),
  utmCampaign: adValue("utm_campaign"),
  utmContent: adValue("utm_content"),
  fbclid: adValue("fbclid"),
  timing: z.enum(timings).optional().catch(undefined),
  startedAt: z.number().int().positive(),
  /** Catalogue the page was built with; pages opened before 23 Dec 2026 do not send it. */
  catalogVersion: z.string().max(40).optional().catch(undefined),
  /** Development-only demo availability: the request is saved but the owner is not alerted. */
  demo: z.boolean().optional().catch(undefined),
});

export async function POST(request: Request) {
  if (!allowRequest(`kerkesa:${clientIp(request)}`)) {
    return NextResponse.json({ error: "Keni dërguar disa kërkesa radhazi. Provoni përsëri pas disa minutash ose na shkruani në WhatsApp." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: FAILED }, { status: 400 });
  }
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true, statusUrl: null });

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0] ?? "form")] ??= i.message;
    return NextResponse.json({ error: "Kontrolloni fushat e shënuara.", fieldErrors }, { status: 400 });
  }
  const input = parsed.data;
  // A negative time means the phone's clock runs ahead of the server's, not a form filled too fast.
  const filledFor = Date.now() - input.startedAt;
  if (filledFor >= 0 && filledFor < MIN_FILL_MS) return NextResponse.json({ error: "Prisni disa sekonda dhe provoni përsëri." }, { status: 400 });

  const demo = input.demo === true && process.env.NODE_ENV !== "production";
  // A retry of a request that is already saved gets its link back before any further check: its
  // date may have passed or the prices changed since, but it must never be told "not sent".
  try {
    const saved = await findSubmitted(input.clientRequestId);
    if (saved) return savedResponse(saved, demo, input);
  } catch (error) {
    logFailure(error);
    return NextResponse.json({ error: FAILED }, { status: 500 });
  }

  const service = input.service as Parameters<typeof validateAnswers>[0];
  const { answers, errors } = validateAnswers(service, input.answers);
  if (Object.keys(errors).length) return NextResponse.json({ error: "Plotësoni pyetjet e shënuara.", answerErrors: errors }, { status: 400 });

  // A tab opened before a catalogue change may have shown another price or other inclusions than
  // the ones saved below. Requests without a calculated price are accepted from any version.
  const outsideTirana = input.zone !== "tirane";
  if (input.catalogVersion !== CATALOG_VERSION && estimateFor(service, answers, { outsideTirana }).kind === "indicative")
    return NextResponse.json({ error: PRICES_UPDATED, code: "prices-updated" }, { status: 409 });

  // A date the visitor picked and reviewed is never dropped silently: if it fell out of range
  // (for example the day turned over at midnight), say so and let them pick again.
  const today = tzDate(new Date());
  let preferredDate: string | undefined;
  if (input.preferredDate) {
    if (!isPreferredDateInRange(input.preferredDate, today))
      return NextResponse.json(
        { error: "Data që zgjodhët nuk është më e lirë për zgjedhje. Zgjidhni një datë tjetër.", fieldErrors: { preferredDate: "Zgjidhni një datë tjetër." } },
        { status: 400 },
      );
    preferredDate = input.preferredDate;
  }
  const slot = input.slot && isValidYmd(input.slot.date) ? input.slot : undefined;
  if (input.mediaIds.length && !looksLikeToken(input.draftKey)) return NextResponse.json({ error: FAILED }, { status: 400 });

  const result = await submitRequest({
    service,
    answers,
    priorities: cleanPriorities(input.priorities),
    note: input.note || undefined,
    name: input.name,
    phone: input.phone,
    channel: input.channel,
    email: input.email,
    preferredTime: preferredDate ? input.preferredTime : undefined,
    area: [zones[input.zone], input.areaDetail].filter(Boolean).join(", "),
    outsideTirana,
    draftKey: looksLikeToken(input.draftKey) ? input.draftKey : undefined,
    mediaIds: input.mediaIds,
    slot,
    preferredDate,
    clientRequestId: input.clientRequestId,
    pagePath: input.pagePath,
    utmSource: input.utmSource,
    utmCampaign: input.utmCampaign,
    utmContent: input.utmContent,
    fbclid: input.fbclid,
    timing: input.timing,
    demo,
  }).catch(logFailure);
  if (!result) return NextResponse.json({ error: FAILED }, { status: 500 });

  if (!result.ok) {
    const status = result.code === "slot-taken" || result.code === "slot-invalid" ? 409 : result.code === "media" ? 422 : 500;
    return NextResponse.json({ error: result.message, code: result.code }, { status });
  }
  return savedResponse(result, demo, input);
}
