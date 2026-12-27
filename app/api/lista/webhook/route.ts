import { NextResponse } from "next/server";
import { Resend } from "resend";
import { stopByEmail } from "@/lib/list/subscribers";

/** Addresses an event tells us to stop writing to. Temporary bounces (a full mailbox) don't count. */
function addressesToStop(event: ReturnType<Resend["webhooks"]["verify"]>): string[] {
  switch (event.type) {
    case "contact.updated":
      return event.data.unsubscribed ? [event.data.email] : [];
    case "email.bounced":
      return event.data.bounce.type === "Permanent" ? event.data.to : [];
    case "email.complained":
    case "email.suppressed":
      return event.data.to;
    default:
      return [];
  }
}

/** Resend tells us about unsubscribes from Broadcasts, bounces and complaints (docs/email-list.md). */
export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not configured" }, { status: 503 });

  const payload = await request.text();
  let event: ReturnType<Resend["webhooks"]["verify"]>;
  try {
    // Checking a signature makes no request; the client only needs some key to be created.
    event = new Resend(process.env.RESEND_API_KEY || "unused").webhooks.verify({
      payload,
      headers: {
        id: request.headers.get("svix-id") ?? "",
        timestamp: request.headers.get("svix-timestamp") ?? "",
        signature: request.headers.get("svix-signature") ?? "",
      },
      webhookSecret: secret,
    });
  } catch {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  const emails = addressesToStop(event);
  if (emails.length) {
    const at = new Date(event.created_at);
    try {
      await stopByEmail(emails, Number.isNaN(at.getTime()) ? new Date() : at);
    } catch (e) {
      console.error("[lista] webhook failed:", e instanceof Error ? e.name : "unknown");
      // Resend sends the event again after an error status.
      return NextResponse.json({ error: "failed" }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
