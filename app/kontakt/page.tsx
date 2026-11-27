import type { ComponentType, ReactNode } from "react";
import { Section } from "@/components/Section";
import { PageHero } from "@/components/PageHero";
import { IconTile } from "@/components/IconTile";
import { ChatIcon, MapPinIcon, PhoneIcon, UsersIcon } from "@/components/icons";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PhoneButton } from "@/components/PhoneButton";
import { BookingSection } from "@/components/booking/BookingSection";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { business, socialLinks } from "@/lib/business";
import { serviceAreaLine } from "@/lib/content";

const breadcrumbItems = [
  { name: "Kryefaqja", path: "/" },
  { name: "Kontakt", path: "/kontakt" },
];

export const metadata = pageMetadata({
  title: "Kontakt: kompani pastrimi në Tiranë",
  description:
    "Kontaktoni Limoni Cleaning në Tiranë: telefon dhe WhatsApp +355 68 900 7252, ose zgjidhni shërbimin dhe datën që ju përshtatet dhe ju kontaktojmë ne.",
  path: "/kontakt",
});

function ContactCard({ icon, title, children }: { icon: ComponentType<{ className?: string }>; title: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col rounded-3xl border border-border bg-bg p-6">
      <IconTile icon={icon} />
      <h2 className="mt-5 text-lg font-semibold text-text-muted">{title}</h2>
      <div className="mt-1">{children}</div>
    </div>
  );
}

const linkClass = "inline-flex min-h-12 items-center text-xl font-bold underline decoration-2 underline-offset-4";

// Only confirmed details from lib/business.ts (email, social profiles); no hours or street address yet.
export default function KontaktPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PageHero
        breadcrumbs={breadcrumbItems}
        eyebrow="Kontakt"
        title="Na kontaktoni"
        intro="Na telefononi, na shkruani në WhatsApp, ose zgjidhni më poshtë shërbimin dhe datën që ju përshtatet."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <WhatsAppButton placement="kontakt" size="lg" />
          <PhoneButton placement="kontakt" size="lg">
            Telefononi
          </PhoneButton>
        </div>
      </PageHero>

      <Section tone="muted">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
          <ContactCard icon={PhoneIcon} title="Telefon dhe WhatsApp">
            <PhoneButton placement="kontakt_card" variant="link" showIcon={false} className="text-xl">
              {business.phoneDisplay}
            </PhoneButton>
          </ContactCard>
          <ContactCard icon={MapPinIcon} title="Zona">
            <p className="text-xl font-bold">{serviceAreaLine}</p>
            <p className="mt-1 text-lg text-text-muted">Baza jonë është në Komunën e Parisit.</p>
            <a
              href={business.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center font-semibold text-primary underline decoration-2 underline-offset-4"
            >
              Na gjeni në Google Maps
            </a>
          </ContactCard>
          {business.email && (
            <ContactCard icon={ChatIcon} title="Email">
              <a href={`mailto:${business.email}`} className={`${linkClass} [overflow-wrap:anywhere]`}>
                {business.email}
              </a>
            </ContactCard>
          )}
          {socialLinks.length > 0 && (
            <ContactCard icon={UsersIcon} title="Rrjetet sociale">
              <div className="flex flex-wrap gap-x-6">
                {socialLinks.map((link) => (
                  <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {link.label}
                  </a>
                ))}
              </div>
            </ContactCard>
          )}
        </div>
      </Section>
      <BookingSection />
    </>
  );
}
