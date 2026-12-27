"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { deletePerson } from "@/lib/list/admin";

/** The address stays in the form body: only the outcome goes into the URL. */
export async function removePerson(formData: FormData) {
  await requireAdmin();
  redirect(`/admin/lista?r=${await deletePerson(String(formData.get("email") ?? ""))}`);
}
