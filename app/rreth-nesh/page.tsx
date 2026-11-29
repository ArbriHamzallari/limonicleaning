import type { ComponentType } from "react";
import { Section } from "@/components/Section";
import { PageHero } from "@/components/PageHero";
import { Eyebrow } from "@/components/Eyebrow";
import { IconTile } from "@/components/IconTile";
import { ChatIcon, ClipboardIcon, DocumentIcon, UsersIcon } from "@/components/icons";
import { BookingSection } from "@/components/booking/BookingSection";
import { Photo } from "@/components/Photo";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { aboutValues } from "@/lib/content";
import { photos, naturalAspect } from "@/lib/photos";

const breadcrumbItems = [
  { name: "Kryefaqja", path: "/" },
  { name: "Rreth nesh", path: "/rreth-nesh" },
];

export const metadata = pageMetadata({
  title: "Rreth nesh: ekipi i pastrimit në Tiranë",
  description:
    "Njihuni me Limoni Cleaning, kompani pastrimi në Tiranë me bazë në Komunën e Parisit dhe ekip me mbi 10 vjet përvojë. Na shkruani në WhatsApp.",
  path: "/rreth-nesh",
});

// One icon per entry of aboutValues, in the same order.
const valueIcons: ComponentType<{ className?: string }>[] = [UsersIcon, DocumentIcon, ClipboardIcon, ChatIcon];

export default function RrethNeshPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />

      <PageHero
        breadcrumbs={breadcrumbItems}
        eyebrow="Limoni Cleaning"
        title="Rreth nesh"
        intro="Limoni Cleaning është kompani pastrimi në Tiranë, me bazë në Komunën e Parisit. Pastrojmë zyra, dyqane, hotele dhe ambientet e përbashkëta të pallateve, si dhe apartamente, shtëpi dhe vila. Lajmë divane, dyshekë dhe qilima, dhe pastrojmë xhama e fasada."
        aside={
          <div className="mx-auto w-full max-w-sm rounded-[2rem] bg-bg p-3 ring-1 ring-border lg:max-w-none">
            <Photo
              src={photos.stairsTeam.src}
              alt={photos.stairsTeam.alt}
              aspect={naturalAspect(photos.stairsTeam)}
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="overflow-hidden rounded-[1.5rem]"
              priority
            />
          </div>
        }
      >
        <div className="mt-6 max-w-xl space-y-4 text-lg text-text-muted">
          <p>
            Kompania është e re, por anëtarët e ekipit kanë mbi 10 vjet përvojë në pastrim, të fituar në kompani të
            tjera pastrimi. Deri tani kemi pastruar mbi 50 prona. Punën e drejton themeluesi, Arbri.
          </p>
          <p>
            Punojmë në Tiranë dhe në zonat përreth, si Kamza dhe Durrësi, një herë ose rregullisht. Pas vlerësimit ju
            japim planin e pastrimit dhe ofertën me shkrim, pa pagesë dhe pa detyrim për të rezervuar.
          </p>
        </div>
      </PageHero>

      <Section tone="muted">
        <div className="text-center">
          <Eyebrow className="bg-bg!">Ekipi</Eyebrow>
          <h2 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.5rem]">
            Si punojmë
          </h2>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {aboutValues.map((value, i) => (
            <li key={value.title} className="flex h-full flex-col rounded-3xl border border-border bg-bg p-6">
              <IconTile icon={valueIcons[i] ?? ClipboardIcon} />
              <h3 className="mt-5 text-xl font-bold">{value.title}</h3>
              <p className="mt-2 text-lg text-text-muted">{value.description}</p>
            </li>
          ))}
        </ul>
      </Section>

      <BookingSection />
    </>
  );
}
