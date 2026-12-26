import Link from "next/link";
import type { ReactNode } from "react";
import { Closing } from "@/components/home/Closing";
import { PageHero } from "@/components/PageHero";
import { gutter } from "@/components/PageParts";
import { PhoneButton } from "@/components/PhoneButton";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { business, socialLinks } from "@/lib/business";
import { serviceAreaLine } from "@/lib/content";
import { offerCtaLabel } from "@/lib/nav";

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

const contactLink =
  "inline-flex min-h-12 items-center text-xl font-bold underline decoration-2 underline-offset-4";

function ContactItem({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t-2 border-ink pt-5">
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export default function KontaktPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PageHero
        breadcrumbs={breadcrumbItems}
        title="Na kontaktoni"
        intro="Na telefononi, na shkruani në WhatsApp, ose kërkoni ofertën tuaj të personalizuar dhe ju kontaktojmë ne."
      >
        <div className="flex flex-wrap gap-3">
          <WhatsAppButton placement="kontakt" size="lg" />
          <PhoneButton placement="kontakt" size="lg">
            Telefononi
          </PhoneButton>
        </div>
        <p className="mt-6">
          Doni të zgjidhni një datë ose të ngarkoni foto?{" "}
          <Link href="/kerko-oferte" className="inline-flex min-h-12 items-center underline decoration-lemon decoration-2 underline-offset-4">
            Plotësoni formularin e gjatë
          </Link>
        </p>
      </PageHero>

      {/* Only confirmed details from lib/business.ts (email, social profiles); no hours or street address yet. */}
      <div className={`bg-paper ${gutter} py-[clamp(56px,6vw,88px)] text-ink`}>
        <div className="mx-auto grid max-w-[1240px] gap-x-20 gap-y-12 md:grid-cols-2">
          <ContactItem title="Telefon dhe WhatsApp">
            <PhoneButton placement="kontakt_card" variant="link" showIcon={false} className="text-xl">
              {business.phoneDisplay}
            </PhoneButton>
          </ContactItem>
          <ContactItem title="Zona">
            <p>{serviceAreaLine}</p>
            <p className="mt-1">Baza jonë është në Komunën e Parisit.</p>
            <a href={business.googleMapsUrl} target="_blank" rel="noopener noreferrer" className={contactLink}>
              Na gjeni në Google Maps
            </a>
          </ContactItem>
          {business.email && (
            <ContactItem title="Email">
              <a href={`mailto:${business.email}`} className={`${contactLink} [overflow-wrap:anywhere]`}>
                {business.email}
              </a>
            </ContactItem>
          )}
          {socialLinks.length > 0 && (
            <ContactItem title="Rrjetet sociale">
              <ul className="flex flex-wrap gap-x-7">
                {socialLinks.map(({ href, label }) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className={contactLink}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </ContactItem>
          )}
        </div>
      </div>

      <Closing label={offerCtaLabel} text="Na tregoni për pronën tuaj dhe ju kontaktojmë së shpejti." placement="kontakt_closing" />
    </>
  );
}
