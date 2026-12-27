import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Closing } from "@/components/home/Closing";
import { PageBand, PhotoHero } from "@/components/PageParts";
import { QuoteButton } from "@/components/QuoteButton";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { aboutValues } from "@/lib/content";
import { offerCtaLabel, offerHref } from "@/lib/nav";
import { photos } from "@/lib/photos";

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

export default function RrethNeshPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PhotoHero breadcrumbs={<Breadcrumbs items={breadcrumbItems} />} title="Rreth nesh" photo={photos.stairsTeam}>
        <p className="max-w-[560px] text-[clamp(18px,1.5vw,21px)] leading-[1.5] text-pretty">
          Limoni Cleaning është kompani pastrimi në Tiranë, me bazë në Komunën e Parisit. Pastrojmë zyra, dyqane, hotele
          dhe ambientet e përbashkëta të pallateve, si dhe apartamente, shtëpi dhe vila. Lajmë divane, dyshekë dhe
          qilima, dhe pastrojmë xhama e fasada.
        </p>
        <QuoteButton href={offerHref} placement="about_hero" size="xl">
          {offerCtaLabel}
        </QuoteButton>
      </PhotoHero>

      <PageBand title="Si punojmë" titleId="si-punojme-titulli">
        <div className="mt-7 grid gap-x-20 gap-y-5 text-xl text-pretty md:grid-cols-2">
          <p>
            Kompania është e re, por anëtarët e ekipit kanë mbi 10 vjet përvojë në pastrim, të fituar në kompani të
            tjera pastrimi. Deri tani kemi pastruar mbi 50 prona.
          </p>
          <p>
            Punojmë në Tiranë dhe në zonat përreth, si Kamza dhe Durrësi, një herë ose rregullisht. Pas vlerësimit ju
            japim planin e pastrimit dhe ofertën me shkrim, pa pagesë dhe pa detyrim për të rezervuar.
          </p>
        </div>
        <div className="mt-[clamp(48px,5vw,72px)] grid gap-x-20 gap-y-10 md:grid-cols-2">
          {aboutValues.map((value) => (
            <div key={value.title} className="border-t-2 border-ink pt-5">
              <h3 className="text-2xl leading-tight font-extrabold text-balance">{value.title}</h3>
              <p className="mt-3 text-pretty">{value.description}</p>
            </div>
          ))}
        </div>
      </PageBand>

      <Closing placement="about_closing" />
    </>
  );
}
