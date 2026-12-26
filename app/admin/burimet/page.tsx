import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { adResults, periods } from "@/lib/admin/sources";

export const metadata = { title: "Burimet" };

const button = "inline-flex min-h-12 items-center border-2 border-border px-4 font-semibold";
const columns = ["Reklama", "Kërkesa", "Të kualifikuara", "Të konfirmuara", "Të përfunduara", "Regjistrime në listë"];

export default async function SourcesPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  await requireAdmin();
  const { d } = await searchParams;
  const days = periods.find((p) => String(p) === d) ?? 30;
  const rows = await adResults(days);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Burimet</h1>
        <Link href="/admin/kerkesa" className={button}>Kërkesat</Link>
      </div>
      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Periudha">
        {periods.map((p) => (
          <Link
            key={p}
            href={`/admin/burimet?d=${p}`}
            aria-current={p === days ? "page" : undefined}
            className={`${button} aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-white`}
          >
            {p} ditët e fundit
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="mt-8 text-text-muted">Asnjë kërkesë dhe asnjë regjistrim në këtë periudhë.</p>
      ) : (
        <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Rezultatet sipas reklamës">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b-2 border-border">
                {columns.map((c) => (
                  <th key={c} scope="col" className="py-3 pr-4 font-semibold">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.ad ?? ""} className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 font-normal break-words">{r.ad ?? "Pa emër reklame"}</th>
                  <td className="py-3 pr-4">{r.requests}</td>
                  <td className="py-3 pr-4">{r.qualified}</td>
                  <td className="py-3 pr-4">{r.confirmed}</td>
                  <td className="py-3 pr-4">{r.completed}</td>
                  <td className="py-3 pr-4">{r.signups}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 max-w-[70ch] text-text-muted">
        E kualifikuar: e do pastrimin sa më shpejt ose këtë muaj, në Tiranë, Kamëz ose Durrës. Formulari i gjatë nuk pyet
        se kur duhet pastrimi, prandaj kërkesat prej tij nuk numërohen si të kualifikuara. Te të konfirmuarat hyjnë edhe
        punët e përfunduara. Periudha numërohet nga dita kur u dërgua kërkesa, ose kur u ruajt email-i për herë të parë.
        Kush e la email-in më parë te formulari i ofertës nuk numërohet te lista. “Pa emër reklame” janë vizitat pa
        reklamë dhe reklamat që nuk e kanë emrin në lidhje.
      </p>
    </div>
  );
}
