import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { listOverview } from "@/lib/list/admin";
import { removePerson } from "./actions";

export const metadata = { title: "Lista" };

const sources: Record<string, string> = { popup: "Dritarja e listës", footer: "Fundi i kryefaqes", oferta: "Formulari i ofertës" };
const results: Record<string, string> = {
  deleted: "Personi u fshi nga lista dhe nga Resend.",
  "deleted-here": "Personi u fshi nga lista jonë, por jo nga Resend. Fshijeni edhe atje me dorë, te Contacts.",
  "not-found": "Kjo adresë nuk është në listë. Kontrolloni si është shkruar.",
};
const button = "inline-flex min-h-12 items-center border-2 border-border px-4 font-semibold";

export default async function ListPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  await requireAdmin();
  const { r } = await searchParams;
  const result = typeof r === "string" && Object.hasOwn(results, r) ? results[r] : null;
  const { all, consenting, unsubscribed, converted, waiting, groups } = await listOverview();
  const totals = [
    ["Gjithsej", all],
    ["Marrin këshilla dhe oferta", consenting],
    ["Të çregjistruar", unsubscribed],
    ["Dërguan kërkesë", converted],
    ["Pa e marrë listën", waiting],
  ] as const;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Lista me email</h1>
        <Link href="/admin/kerkesa" className={button}>Kërkesat</Link>
      </div>
      {result && <p role="status" className="mt-6 border-2 border-primary p-4 font-semibold">{result}</p>}

      <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {totals.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end border-2 border-border p-4">
            <dt className="text-text-muted">{label}</dt>
            <dd className="text-3xl font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-10 text-2xl font-extrabold">Nga erdhën</h2>
      {groups.length === 0 ? (
        <p className="mt-3 text-text-muted">Askush në listë ende.</p>
      ) : (
        <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Nga erdhën">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b-2 border-border">
                {["Vendi në faqe", "Reklama", "Persona", "Çregjistrime", "Kërkesa"].map((h) => (
                  <th key={h} scope="col" className="py-3 pr-4 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => {
                const ad = [g.utmSource, g.utmCampaign, g.utmContent].filter(Boolean).join(" / ");
                return (
                  <tr key={JSON.stringify([g.source, g.utmSource, g.utmCampaign, g.utmContent])} className="border-b border-border">
                    <td className="py-3 pr-4">{sources[g.source] ?? g.source}</td>
                    <td className="py-3 pr-4 break-words">{ad || "Pa reklamë"}</td>
                    <td className="py-3 pr-4">{g._count._all}</td>
                    <td className="py-3 pr-4">{g._count.unsubscribedAt}</td>
                    <td className="py-3 pr-4">{g._count.convertedAt}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="mt-10 text-2xl font-extrabold">Shkarkoni listën</h2>
      <p className="mt-3 text-text-muted">
        Skedari ka adresat e të gjithëve. Shkruajuni vetëm atyre që pranuan këshilla dhe nuk janë çregjistruar.
      </p>
      {/* A plain link: next/link would fetch the file ahead of the click. */}
      <a href="/admin/lista/eksport" className={`mt-4 ${button}`}>Shkarko CSV</a>

      <h2 className="mt-10 text-2xl font-extrabold">Fshini një person</h2>
      <p className="mt-3 text-text-muted">
        Vetëm kur e kërkon vetë. Fshirja nuk kthehet mbrapsht dhe nuk prek kërkesat për pastrim me të njëjtin email.
      </p>
      <form action={removePerson} className="mt-4 max-w-md">
        <label htmlFor="email" className="font-semibold">Adresa e plotë e email-it</label>
        <input
          id="email" name="email" type="email" required maxLength={120} autoComplete="off"
          className="mt-2 block min-h-12 w-full border-2 border-border bg-bg px-4 text-lg focus:border-primary"
        />
        <button className={`mt-4 ${button}`}>Fshije nga lista</button>
      </form>
    </div>
  );
}
