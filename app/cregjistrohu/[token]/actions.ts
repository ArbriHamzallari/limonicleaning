"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { looksLikeToken } from "@/lib/booking/tokens";
import { syncLater } from "@/lib/list/after";
import { findByToken, unsubscribe } from "@/lib/list/subscribers";
import { allowRequest } from "@/lib/rate-limit";

/** Authorised only by the unguessable token in the link. */
export async function leaveList(formData: FormData) {
  const token = formData.get("token");
  if (!looksLikeToken(token)) redirect("/");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  let failed = !allowRequest(`cregjistrohu:${ip}`, Date.now(), 20);
  if (!failed) {
    try {
      const row = await findByToken(token);
      if (row && !row.unsubscribed && (await unsubscribe(token))) after(() => syncLater(row.id));
    } catch (e) {
      console.error("[lista] unsubscribe failed:", e instanceof Error ? e.name : "unknown");
      failed = true;
    }
  }
  redirect(`/cregjistrohu/${token}${failed ? "?gabim=1" : ""}`);
}
