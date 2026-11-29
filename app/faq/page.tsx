import { Section } from "@/components/Section";
import { FaqItem } from "@/components/FaqItem";
import { PageHero } from "@/components/PageHero";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PhoneButton } from "@/components/PhoneButton";
import { BookingSection } from "@/components/booking/BookingSection";
import { JsonLd, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import { faqEntries } from "@/lib/content";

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
        eyebrow="Pyetje"
        title="Pyetje të shpeshta"
        intro="Nuk e gjeni përgjigjen? Na shkruani në WhatsApp ose na lini numrin."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <WhatsAppButton placement="faq_hero" size="lg" />
          <PhoneButton placement="faq_hero" size="lg" />
        </div>
      </PageHero>

      <Section tone="muted">
        <div className="mx-auto max-w-3xl rounded-3xl bg-bg px-5 ring-1 ring-border sm:px-8 [&>details:last-child]:border-b-0">
          {faqEntries.map((entry) => (
            <FaqItem key={entry.question} question={entry.question} answer={entry.answer} />
          ))}
        </div>
      </Section>

      <BookingSection intro="Keni një pyetje tjetër? Na shkruani në WhatsApp ose na telefononi. Ose zgjidhni shërbimin dhe datën, dhe ju kontaktojmë ne." />
    </>
  );
}
