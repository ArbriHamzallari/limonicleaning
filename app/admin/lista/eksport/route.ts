import { requireAdmin } from "@/lib/admin/auth";
import { listCsv } from "@/lib/list/admin";

export async function GET() {
  await requireAdmin();
  return new Response(await listCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lista-limoni-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
