import { Section } from "@/components/Section";
import { PageHero } from "@/components/PageHero";
import { IconTile } from "@/components/IconTile";
import { CalendarIcon, ChatIcon, ClipboardIcon, DocumentIcon } from "@/components/icons";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PhoneButton } from "@/components/PhoneButton";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { assessmentBenefit, visitNote } from "@/lib/assessment";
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
  { text: "Arbri e shqyrton kërkesën, fotot dhe datën.", icon: DocumentIcon },
  { text: "Nëse duhet, ju pyet për detaje ose cakton një vlerësim.", icon: ChatIcon },
  { text: "Merrni ofertën: e njëjta, ose një e rishikuar që e pranoni ju.", icon: ClipboardIcon },
  { text: "Pastrimi konfirmohet vetëm pasi të biem dakord.", icon: CalendarIcon },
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
        compact
        breadcrumbs={breadcrumbItems}
        eyebrow="Kërko ofertë"
        title="Kërkoni vlerësim dhe ofertë"
        intro={`Disa pyetje të shkurtra, foto nëse doni, dhe një datë. ${assessmentBenefit}`}
      >
        <p className="mt-4 flex flex-wrap items-center gap-x-5 lg:hidden">
          <span className="text-text-muted">Më shpejt?</span>
          <WhatsAppButton placement="kerko_oferte_top" variant="link">
            WhatsApp
          </WhatsAppButton>
          <PhoneButton placement="kerko_oferte_top" variant="link" showIcon={false}>
            068 900 7252
          </PhoneButton>
        </p>
      </PageHero>
      <Section className="pt-0! sm:pt-0!">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* min-w-0: grid items default to min-width:auto, so a long file name would widen the page. */}
          {/* The wizard draws its own card; this only rounds it and lifts it off the page like the booking section. */}
          <div className="min-w-0 lg:col-span-8 [&>[data-lead-form]]:rounded-[2rem] [&>[data-lead-form]]:shadow-[0_24px_50px_-30px_rgba(15,53,32,0.45)]">
            <BookingWizard key={initial ?? "none"} initialService={initial} uploadsEnabled={storageDriver() !== null} />
          </div>
          <aside className="grid min-w-0 content-start gap-4 lg:col-span-4">
            <div className="rounded-3xl bg-bg-muted p-6">
              <h2 className="text-xl font-bold">Çfarë ndodh më pas</h2>
              <ol className="mt-5 grid gap-4">
                {nextSteps.map((s) => (
                  <li key={s.text} className="flex items-start gap-4">
                    <IconTile icon={s.icon} className="h-11! w-11! rounded-xl! [&>svg]:h-5 [&>svg]:w-5" />
                    <span className="pt-2 text-lg">{s.text}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-base text-text-muted">{visitNote}</p>
            </div>
            <div className="on-dark rounded-3xl bg-primary-deep p-6 text-text-on-dark">
              <h2 className="text-xl font-bold text-white">Preferoni të flisni direkt?</h2>
              <div className="mt-4 grid gap-3">
                <WhatsAppButton placement="kerko_oferte_aside" size="lg" />
                <PhoneButton placement="kerko_oferte_aside" size="lg" />
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
