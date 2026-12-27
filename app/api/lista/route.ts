import { NextResponse, after } from "next/server";
import { z } from "zod";
import { cleanAdValue } from "@/lib/attribution";
import { listFormSources } from "@/lib/list/consent";
import { deliverSignUp } from "@/lib/list/after";
import { signUp } from "@/lib/list/subscribers";
import { allowRequest, clientIp } from "@/lib/rate-limit";

const FAILED = "Kërkesa nuk u dërgua. Provoni përsëri ose na e kërkoni listën në WhatsApp.";
const adValue = (param: Parameters<typeof cleanAdValue>[0]) => z.unknown().optional().transform((v) => cleanAdValue(param, v));

const schema = z.object({
  email: z.string().trim().max(120, "Email-i është shumë i gjatë.").pipe(z.email("Email-i nuk duket i saktë.")),
  /** Only a real tick counts as consent. */
  consent: z.unknown().optional().transform((v) => v === true),
  source: z.enum(listFormSources),
  utmSource: adValue("utm_source"),
  utmCampaign: adValue("utm_campaign"),
  utmContent: adValue("utm_content"),
});

/** Free list by email (docs/email-list.md). The answer is the same for a new and a known address. */
export async function POST(request: Request) {
  if (!allowRequest(`lista:${clientIp(request)}`)) {
    return NextResponse.json({ error: "Provuat disa herë radhazi. Provoni përsëri pas disa minutash." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: FAILED }, { status: 400 });
  }
  if (typeof body === "object" && body && "website" in body && typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues.find((i) => i.path[0] === "email");
    return NextResponse.json({ error: issue ? "Shkruani një email të saktë, p.sh. emri@email.com." : FAILED }, { status: 400 });
  }
  try {
    const person = await signUp(parsed.data);
    after(() => deliverSignUp(person));
  } catch (e) {
    // Only the name: a database error can contain the address.
    console.error("[lista] sign-up failed:", e instanceof Error ? e.name : "unknown");
    return NextResponse.json({ error: FAILED }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
