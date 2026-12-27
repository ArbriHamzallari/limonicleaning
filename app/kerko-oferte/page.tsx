import { PageHero } from "@/components/PageHero";
import { gutter } from "@/components/PageParts";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PhoneButton } from "@/components/PhoneButton";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { assessmentBenefit, visitNote } from "@/lib/assessment";
import { business } from "@/lib/business";
import { isServiceKey, type ServiceKey } from "@/lib/booking/catalog";
import { storageDriver } from "@/lib/booking/storage";

const breadcrumbItems = [
  { name: "Kryefaqja", path: "/" },
  { name: "Kërko ofertë", path: "/kerko-oferte" },
];

export const metadata = pageMetadata({
  title: "Kërko vlerësim dhe ofertë për pastrim",
  description:
    "Kërkoni vlerësim për pastrim në Tiranë: plan pastrimi dhe ofertë me shkrim, pa pagesë. Shtëpi, zyrë, vilë ose pas ndërtimit. Ose na shkruani në WhatsApp.",
  path: "/kerko-oferte",
});

const nextSteps = [
  "Ekipi ynë e shqyrton kërkesën, fotot dhe datën.",
  "Nëse duhet, ju pyet për detaje ose cakton një vlerësim.",
  "Merrni ofertën: e njëjta, ose një e rishikuar që e pranoni ju.",
  "Pastrimi konfirmohet vetëm pasi të biem dakord.",
];

/** ?sherbimi= from service pages; /per-biznese sends "biznese", which maps to offices. */
function preselect(param: string | string[] | undefined): ServiceKey | undefined {
  const v = Array.isArray(param) ? param[0] : param;
  if (v === "biznese") return "zyra";
  return isServiceKey(v) ? v : undefined;
}

export default async function KerkoOfertePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const initial = preselect((await searchParams).sherbimi);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PageHero
        breadcrumbs={breadcrumbItems}
        title="Kërkoni vlerësim dhe ofertë"
        intro={`Disa pyetje të shkurtra, foto nëse doni, dhe një datë. ${assessmentBenefit}`}
      >
        <div className="flex flex-wrap items-center gap-x-6 text-lg lg:hidden">
          <span>Më shpejt?</span>
          <WhatsAppButton placement="kerko_oferte_top" variant="link">
            WhatsApp
          </WhatsAppButton>
          <PhoneButton placement="kerko_oferte_top" variant="link" showIcon={false}>
            {business.phoneDisplay}
          </PhoneButton>
        </div>
      </PageHero>

      <section aria-labelledby="faqja-titulli" className={`bg-paper ${gutter} py-[clamp(40px,5vw,80px)] text-ink`}>
        {/* min-w-0: grid items default to min-width:auto, so a long file name would widen the page. */}
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-8">
            <BookingWizard
              key={initial ?? "none"}
              initialService={initial}
              uploadsEnabled={storageDriver() !== null}
            />
          </div>
          <aside className="grid min-w-0 content-start gap-10 lg:col-span-4">
            <div className="border-t-2 border-ink pt-5">
              <h2 className="text-2xl leading-tight font-extrabold">Çfarë ndodh më pas</h2>
              <ol className="mt-4 border-t border-line">
                {nextSteps.map((step) => (
                  <li key={step} className="border-b border-line py-4">
                    {step}
                  </li>
                ))}
              </ol>
              <p className="mt-5">{visitNote}</p>
            </div>
            <div className="on-dark bg-ink p-6 text-paper">
              <h2 className="text-2xl leading-tight font-extrabold">Preferoni të flisni direkt?</h2>
              <div className="mt-5 grid gap-3">
                <WhatsAppButton placement="kerko_oferte_aside" size="lg" />
                <PhoneButton placement="kerko_oferte_aside" size="lg" />
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
