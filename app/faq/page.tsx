import { Closing } from "@/components/home/Closing";
import { FaqItem } from "@/components/FaqItem";
import { PageHero } from "@/components/PageHero";
import { gutter } from "@/components/PageParts";
import { PhoneButton } from "@/components/PhoneButton";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { JsonLd, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import { faqEntries } from "@/lib/content";
import { offerCtaLabel } from "@/lib/nav";

const breadcrumbItems = [
  { name: "Kryefaqja", path: "/" },
  { name: "Pyetje të shpeshta", path: "/faq" },
];

export const metadata = pageMetadata({
  title: "Pyetje të shpeshta për pastrimin në Tiranë",
  description:
    "Përgjigje për pyetjet më të shpeshta rreth pastrimit në Tiranë: çfarë përfshin, si kërkohet oferta dhe ku punojmë. Për të tjera, na shkruani në WhatsApp.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faqEntries)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PageHero
        breadcrumbs={breadcrumbItems}
        title="Pyetje të shpeshta"
        intro="Nuk e gjeni përgjigjen? Na shkruani në WhatsApp ose na telefononi."
      >
        <div className="flex flex-wrap gap-3">
          <WhatsAppButton placement="faq_hero" size="lg" />
          <PhoneButton placement="faq_hero" size="lg" />
        </div>
      </PageHero>

      <section aria-labelledby="faqja-titulli" className={`bg-paper ${gutter} py-[clamp(56px,6vw,88px)] text-ink`}>
        <div className="mx-auto max-w-[1240px] border-t-2 border-ink">
          {faqEntries.map((item, i) => (
            <FaqItem key={item.question} {...item} large defaultOpen={i === 0} />
          ))}
        </div>
      </section>

      <Closing
        text="Keni një pyetje tjetër? Na shkruani në WhatsApp ose na telefononi. Ose na tregoni për pronën dhe ju kontaktojmë ne."
        label={offerCtaLabel}
        placement="faq_closing"
      />
    </>
  );
}
