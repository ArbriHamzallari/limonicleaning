import { after } from "next/server";
import { syncLater } from "@/lib/list/after";
import { findByToken, unsubscribe } from "@/lib/list/subscribers";

const noStore = { "Cache-Control": "no-store" };

/** One-click unsubscribe (RFC 8058): mail programs POST here from their own button. The answer has no
 *  body and is the same for an unknown link, so it says nothing about who is on the list. */
export async function POST(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  try {
    const row = await findByToken(token);
    if (row && !row.unsubscribed && (await unsubscribe(token))) after(() => syncLater(row.id));
  } catch (e) {
    console.error("[lista] one-click unsubscribe failed:", e instanceof Error ? e.name : "unknown");
    return new Response(null, { status: 500, headers: noStore });
  }
  return new Response(null, { status: 200, headers: noStore });
}

/** Opened as a link: show the page with the button. A GET never unsubscribes, because mail scanners open links. */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return new Response(null, { status: 303, headers: { ...noStore, Location: new URL(`/cregjistrohu/${encodeURIComponent(token)}`, request.url).href } });
}
