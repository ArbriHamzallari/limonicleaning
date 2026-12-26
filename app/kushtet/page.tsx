import { gutter } from "@/components/PageParts";
import { SplitHeading } from "@/components/SplitHeading";
import { splitTitle } from "@/lib/split-title";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { business } from "@/lib/business";
import { guarantee } from "@/lib/guarantee";

const breadcrumbItems = [{ name: "Kryefaqja", path: "/" }, { name: "Kushtet e Shërbimit", path: "/kushtet" }];

export const metadata = pageMetadata({
  title: "Kushtet e shërbimit",
  description: "Kushtet e shërbimit të Limoni Cleaning: si funksionojnë kërkesat për ofertë, oferta, shtyrja ose anulimi i pastrimit dhe si trajtohen shqetësimet tuaja.",
  path: "/kushtet",
});

export default function KushtetPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <section className={`bg-paper ${gutter} pt-6 pb-[clamp(72px,8vw,120px)] text-ink sm:pt-10`}>
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs items={breadcrumbItems} />
        </div>
        <article className="mx-auto mt-6 max-w-3xl">
          <SplitHeading as="h1" {...splitTitle("Kushtet e Shërbimit")} className="text-[clamp(42px,4.4vw,68px)]! wrap-break-word" />
          <p className="mt-3 text-sm">Përditësuar së fundmi: dhjetor 2026.</p>

          <h2 className="mt-10 text-2xl font-extrabold">Kërkesat për ofertë</h2>
          <p className="mt-3">
            Një kërkesë e dërguar nga faqja nuk është rezervim. Pasi e marrim, ju kontaktojmë në
            telefon ose në WhatsApp, pyesim për pronën dhe ju japim ofertën. Pastrimi caktohet vetëm
            kur bini dakord për ofertën, ditën dhe orën.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Kërkesa, data dhe konfirmimi</h2>
          <p className="mt-3">
            Çmimi dhe lista e punëve që shihni kur dërgoni kërkesën janë paraprake. Nëse faqja ju tregon
            se një orar është mbajtur, ai mbahet përkohësisht vetëm ndërsa e shqyrtojmë kërkesën; nuk është
            pastrim i konfirmuar. Nëse zgjidhni një datë të preferuar, ajo nuk mbahet. Kur pas shqyrtimit
            ndryshojmë çmimin, punët ose datën, ju dërgojmë një ofertë të rishikuar dhe pastrimi
            konfirmohet vetëm nëse e pranoni. Pastrimi konfirmohet kur biem dakord për vendndodhjen,
            punët, çmimin dhe datën. Kërkesën mund ta anuloni nga lidhja juaj private ose duke na shkruar.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Oferta</h2>
          <p className="mt-3">
            Për pastrimin me themel të apartamenteve, shtëpive dhe vilave, faqja tregon një çmim fillestar për metër katror
            në lekë të reja. Ai nuk është ofertë përfundimtare dhe nuk vlen për shërbime të tjera ose
            shërbime shtesë. Për të gjitha shërbimet, oferta varet nga
            madhësia dhe gjendja e pronës, lloji i pastrimit dhe punët që përfshihen, dhe totali
            konfirmohet me shkrim para pastrimit. Për zonat jashtë Tiranës, mundësinë dhe kostot e
            transportit i sqarojmë paraprakisht.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Plani i pastrimit dhe oferta me shkrim</h2>
          <p className="mt-3">
            Pas vlerësimit (me telefon, me foto nëse dëshironi, ose me vizitë kur duhet) ju dërgojmë
            pa pagesë planin e pastrimit dhe ofertën me shkrim. Marrja e ofertës nuk ju detyron të
            rezervoni pastrimin. Nëse një vizitë vlerësimi ka ndonjë kosto, jua themi përpara dhe vijmë
            vetëm pasi të bini dakord.
          </p>

          <h2 id="garancia" className="mt-10 scroll-mt-6 text-2xl font-extrabold">
            Garancia
          </h2>
          {guarantee.terms.map((term) => (
            <p key={term} className="mt-3">
              {term}
            </p>
          ))}

          <h2 className="mt-10 text-2xl font-extrabold">Shtyrja dhe anulimi</h2>
          <p className="mt-3">
            Nëse duhet ta shtyni ose ta anuloni pastrimin, na njoftoni sa më shpejt në telefon ose
            në WhatsApp.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Përgjegjësia</h2>
          <p className="mt-3">
            Ekipi ynë trajton çdo pronë me kujdes. Nëse keni ndonjë shqetësim për punën e kryer, na
            njoftoni në telefon ose në WhatsApp dhe e shqyrtojmë bashkë.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Kontakt</h2>
          <p className="mt-3">
            Për çdo pyetje rreth këtyre kushteve, na kontaktoni në {business.phoneDisplay}.
          </p>
        </article>
      </section>
    </>
  );
}
