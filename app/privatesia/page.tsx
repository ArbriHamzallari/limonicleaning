import { MeasurementChoice } from "@/components/MeasurementChoice";
import { gutter } from "@/components/PageParts";
import { SplitHeading } from "@/components/SplitHeading";
import { splitTitle } from "@/lib/split-title";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { business } from "@/lib/business";

const breadcrumbItems = [{ name: "Kryefaqja", path: "/" }, { name: "Politika e Privatësisë", path: "/privatesia" }];

export const metadata = pageMetadata({
  title: "Politika e privatësisë",
  description: "Si i mbledh, i përdor dhe i ruan Limoni Cleaning të dhënat që na jepni kur kërkoni ofertë për pastrim, dhe si mund të kërkoni t'i shihni ose t'i fshini.",
  path: "/privatesia",
});

export default function PrivatesiaPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <section className={`bg-paper ${gutter} pt-6 pb-[clamp(72px,8vw,120px)] text-ink sm:pt-10`}>
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs items={breadcrumbItems} />
        </div>
        <article className="mx-auto mt-6 max-w-3xl">
          <SplitHeading as="h1" {...splitTitle("Politika e Privatësisë")} className="text-[clamp(42px,4.4vw,68px)]! wrap-break-word" />
          <p className="mt-3 text-sm">Përditësuar së fundmi: dhjetor 2026.</p>

          <p className="mt-8">
            Kjo faqe shpjegon çfarë të dhënash mbledh {business.name} kur përdorni faqen tonë, si i
            përdorim dhe si mund të na kontaktoni për to.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Çfarë të dhënash mbledhim</h2>
          <p className="mt-3">
            Kur plotësoni formularin e kërkesës për vlerësim, ruajmë vetëm atë që na jepni: emrin,
            numrin e telefonit, llojin e pastrimit dhe mënyrën si preferoni t&apos;ju kontaktojmë.
            Nëse i plotësoni, ruajmë edhe zonën ose qytetin, sipërfaqen, gjendjen e pronës, sa shpejt ju duhet pastrimi, kohën ose
            datën që preferoni, mënyrën e vlerësimit, zonat që ju interesojnë dhe mesazhin. Ruajmë
            gjithashtu faqen nga u dërgua kërkesa dhe, kur ekziston, burimin dhe emrin e
            reklamës (UTM) dhe numrin e klikimit që i shton lidhjes Meta (fbclid), që të
            kuptojmë si na gjetët.
          </p>
          <p className="mt-3">
            Kur dërgoni një kërkesë për vlerësim, ruajmë edhe përgjigjet për pronën, datën ose orën që
            zgjidhni dhe, nëse i shkruani, email-in dhe lagjen ose adresën e pronës. Email-in e
            përdorim vetëm për t&apos;ju shkruar për këtë kërkesë, përveç kur shënoni vetë kutinë
            për këshilla dhe oferta. Nëse i ngarkoni, ruajmë edhe fotot
            dhe videot. Fotot dhe videot ruhen privatisht, jo në
            lidhje publike: i shohim vetëm ne, kur shqyrtojmë kërkesën, dhe nuk analizohen automatikisht.
            Nuk u jepen automatikisht të gjithë punonjësve. Fotot nga telefoni mund të përmbajnë të dhëna
            të vendndodhjes; nëse nuk doni t&apos;i ndani, fotografoni pa to ose vazhdoni pa foto. Skedarët
            që ngarkohen por nuk dërgohen me një kërkesë fshihen brenda 24 orëve. Fotot që na dërgoni në
            WhatsApp mbeten në bisedën tuaj me ne dhe nuk ruhen nga kjo faqe.
          </p>
          <p className="mt-3">
            Pas dërgimit merrni një lidhje private për kërkesën tuaj. Kushdo që e ka lidhjen mund ta
            shohë kërkesën, prandaj mos ua jepni të tjerëve. Në kalendarin tonë të brendshëm (Google
            Calendar) shënojmë vetëm llojin e shërbimit dhe orën, pa emrin, numrin apo fotot tuaja. Faqja nuk i ruan në pajisjen tuaj emrin, numrin ose mesazhin që shkruani në
            formular: ato mbahen vetëm në memorien e faqes derisa ta dërgoni ose ta mbyllni. (Shfletuesi
            juaj mund t&apos;i mbajë mend vetë, nëse keni aktivizuar plotësimin automatik.)
          </p>

          <h2 id="lista" className="mt-10 text-2xl font-extrabold">Lista falas dhe email-et tona</h2>
          <p className="mt-3">
            Kur kërkoni listën falas, ruajmë adresën tuaj të email-it, ditën dhe orën, vendin në faqe ku e
            kërkuat dhe, kur ekziston, burimin dhe emrin e reklamës (UTM). Adresën e përdorim për
            t&apos;ju dërguar listën që kërkuat.
          </p>
          <p className="mt-3">
            Këshilla dhe oferta ju dërgojmë vetëm nëse shënoni vetë kutinë përkatëse, te lista ose te
            kërkesa për ofertë. Atëherë ruajmë edhe fjalinë që pranuat dhe kohën kur e pranuat. Shënojmë
            edhe cilat email-e ju kemi dërguar dhe nëse na keni dërguar një kërkesë për pastrim, që të mos
            ju shkruajmë pa nevojë.
          </p>
          <p className="mt-3">
            Email-et dërgohen përmes Resend, që i përpunon të dhënat në emrin tonë. Çdo email i listës ka
            një lidhje ku çregjistroheni me një buton. Pas çregjistrimit i ruajmë adresën dhe të dhënat e
            mësipërme, por nuk ju shkruajmë më. Nëse doni t&apos;i fshijmë krejt, na shkruani në{" "}
            <a href={`mailto:${business.email}`} className="underline underline-offset-4">{business.email}</a>.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Si i përdorim</h2>
          <p className="mt-3">
            Numrin e përdorim vetëm për t&apos;ju kontaktuar për këtë kërkesë, në telefon ose në
            WhatsApp, dhe për të organizuar pastrimin nëse bini dakord. Nuk i shesim të dhënat tuaja dhe
            nuk ua japim emrin, numrin, email-in, përgjigjet ose fotot tuaja palëve të treta për qëllime
            marketingu. Çfarë marrin Google dhe Meta, vetëm nëse e lejoni, shkruhet te “Cookies dhe matja”.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Ku ruhen të dhënat</h2>
          <p className="mt-3">
            Kërkesat ruhen në bazën tonë të të dhënave, te ofruesi i hostimit të faqes (Vercel) dhe
            ofruesi i bazës së të dhënave; fotot dhe videot te ofruesi ynë i ruajtjes së skedarëve. Orët e
            punëve shënohen në Google Calendar, pa të dhëna personale. Njoftimi për çdo kërkesë të re na vjen me email (përmes
            Resend) dhe, kur është aktivizuar, në WhatsApp (përmes WhatsApp Business të Meta-s). Këta
            ofrues i përpunojnë të dhënat në emrin tonë, sipas kushteve të tyre.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Të drejtat tuaja</h2>
          <p className="mt-3">
            Mund të kërkoni në çdo kohë të shihni, të korrigjoni ose të fshini të dhënat, email-in, fotot dhe
            videot që na keni dhënë, duke na kontaktuar në {business.phoneDisplay} ose në WhatsApp.
          </p>

          <h2 className="mt-10 text-2xl font-extrabold">Cookies dhe matja</h2>
          <p className="mt-3">
            Pa lejen tuaj kjo faqe nuk vendos cookies. Në shfletuesin tuaj ruan
            vetëm katër gjëra, pa emër, telefon ose email: të dhënat e reklamës (UTM dhe fbclid) dhe
            përgjigjet tuaja te faqja e ofertës bashkë me numrin e pyetjeve që keni kaluar, të dyja deri sa të mbyllni skedën, zgjedhjen tuaj për matjen (Pranoj ose Refuzoj), si dhe një shënim
            për dritaren e listës falas: nëse e keni parë, nëse zgjodhët “Jo tani” dhe kur, ose nëse
            na keni dërguar tashmë email-in ose një kërkesë. Ky shënim shërben që dritarja të mos
            hapet shumë shpesh. Pjesa që tregon se e keni parë dritaren fshihet kur mbyllni skedën; pjesët
            për “Jo tani” dhe për email-in ose kërkesën, si dhe zgjedhja për matjen, mbeten derisa të fshini
            të dhënat e shfletuesit.
          </p>
          <p className="mt-3">
            Kur matja është aktive, ju pyesim nëse e lejoni. Vetëm pasi shtypni “Pranoj” ngarkohen Google
            Analytics dhe Meta Pixel. Ata vendosin cookies dhe marrin faqet publike që hapni, bashkë me të
            dhënat e reklamës në lidhje, adresën IP, të dhëna për pajisjen dhe shfletuesin, dhe disa veprime:
            për shembull, që hapët një shërbim, që nisët formularin dhe në cilën pyetje jeni, që dërguat një
            kërkesë ose që kërkuat listën falas. Kur dërgoni një kërkesë, Meta merr njërin nga dy emra, sipas
            asaj se kur dhe ku e doni pastrimin; vetë përgjigjet nuk i merr. Google dhe Meta i përdorin këto
            të dhëna edhe sipas kushteve të tyre; Meta mund t&apos;i lidhë me llogarinë tuaj në Facebook ose Instagram.
          </p>
          <p className="mt-3">
            Nuk u dërgojmë emrin, numrin, email-in, adresën, mesazhet, fotot ose përgjigjet tuaja, dhe matja
            nuk punon te faqja private e kërkesës suaj. Nëse refuzoni, asgjë prej tyre nuk ngarkohet dhe faqja
            punon njësoj.
          </p>
          <MeasurementChoice />

          <h2 className="mt-10 text-2xl font-extrabold">Kontakt</h2>
          <p className="mt-3">
            Për çdo pyetje rreth kësaj politike, na kontaktoni në {business.phoneDisplay}.
          </p>
        </article>
      </section>
    </>
  );
}
