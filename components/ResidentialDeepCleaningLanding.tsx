import { Breadcrumbs } from "./Breadcrumbs";
import { FaqItem } from "./FaqItem";
import { FounderVideo } from "./FounderVideo";
import { BeforeAfterPair } from "./home/BeforeAfterPair";
import { Closing } from "./home/Closing";
import { GoogleRating } from "./home/GoogleRating";
import { PriceCalculator } from "./home/PriceCalculator";
import { gutter, PageBand, PageBlock, PhotoHero } from "./PageParts";
import { QuoteButton } from "./QuoteButton";
import { HeroWhatsApp, MediaColumns, pageFor, PlainList, RelatedPages, Stack } from "./ServicePage";
import { TextLink } from "./TextLink";
import { TrackView } from "./TrackView";
import { assessmentBenefit, assessmentBenefitText, assessmentRoutes, visitNote } from "@/lib/assessment";
import { deepCleanFaq } from "@/lib/content";
import { latestApartmentPhotos } from "@/lib/latest-project-media";
import { offerCtaLabel, offerHrefFor } from "@/lib/nav";
import { photos, videos } from "@/lib/photos";
import {
  DEEP_CLEAN_EXAMPLE_M2,
  DEEP_CLEAN_RATE_LEK,
  deepCleanExampleTotal as exampleTotal,
  deepCleanExampleUnits,
} from "@/lib/quote";
import { JsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { serviceParts } from "@/lib/service-proof";
import { getService, pageLink } from "@/lib/services";

const deepCleaning = getService("me-themel");
const { hero, pairs } = serviceParts(deepCleaning);
const offer = offerHrefFor("me-themel");

const breadcrumbs = [
  { name: "Kryefaqja", path: "/" },
  { name: "Shërbimet", path: "/sherbime" },
  { name: "Pastrim me themel", path: "/pastrim-me-themel-tirane" },
];

const facts = [
  { title: "50+ prona", text: "të pastruara nga ekipi ynë" },
  { title: "Mbi 10 vjet përvojë", text: "në punën e anëtarëve të ekipit" },
  { title: "Pajisje profesionale", text: "për pastrimin me kujdes të sipërfaqeve të përshtatshme" },
];

const included = [
  {
    label: "Kuzhina",
    text: "Banakët, dollapët nga brenda, furra, frigoriferi dhe sipërfaqet e përdorimit të përditshëm.",
  },
  {
    label: "Banja",
    text: "Pllakat, lavamanët, dushi, tualeti, pasqyrat dhe zonat ku grumbullohen papastërtitë.",
  },
  {
    label: "Dhomat",
    text: "Dyshemetë, mobiliet, dyert, kornizat, bazamentet dhe këndet që nuk pastrohen çdo ditë.",
  },
  {
    label: "Xhamat dhe detajet",
    text: "Xhamat, kornizat, pragjet dhe pjesët e arritshme, sipas gjendjes së pronës.",
  },
];

const priceChanges = [
  "Gjendja e pronës dhe sa kohë ka që nuk është pastruar me themel",
  "Mbetjet pas punimeve: ky pastrim vlerësohet veçmas",
  "Shërbimet shtesë: sa divanë, dyshekë ose tapete doni të lani, përmasat, materiali dhe gjendja e tyre",
  "Zona: për vendet jashtë Tiranës sqarojmë paraprakisht transportin",
];

const excluded = [
  "Larja dhe hekurosja e rrobave",
  "Largimi i mbetjeve të mëdha të ndërtimit dhe lyerja e mureve",
  "Rimbushja e produkteve të konsumit",
];

const preparation = [
  "Largoni nga sipërfaqet sendet personale dhe të vlefshme",
  "Na tregoni për sende të brishta, njolla të vjetra ose zona ku nuk duhet të prekim",
];

/** The deep-clean page: the same five parts as every service page, with the published price. */
export function ResidentialDeepCleaningLanding() {
  return (
    <>
      <JsonLd data={serviceJsonLd(deepCleaning.h1, deepCleaning.intro, deepCleaning.path)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <TrackView service="me-themel" />

      <PhotoHero
        breadcrumbs={<Breadcrumbs items={breadcrumbs} />}
        title="Pastrim me themel në Tiranë, deri në detaj"
        photo={hero}
      >
        <p className="max-w-[560px] text-[clamp(18px,1.5vw,21px)] leading-[1.5] text-pretty">
          Kuzhina, banja, xhamat dhe vendet që pastrimi i përditshëm nuk i arrin. Divanët, dyshekët dhe tapetet shtohen
          sipas kërkesës.
        </p>
        <div className="max-w-[560px] border-t border-line pt-5">
          <p className="text-2xl leading-tight font-extrabold">
            Apartamente, shtëpi dhe vila: nga {DEEP_CLEAN_RATE_LEK} lekë të reja/m²
          </p>
          <p className="mt-2">
            Për shembull, {DEEP_CLEAN_EXAMPLE_M2} m² × {DEEP_CLEAN_RATE_LEK} = {exampleTotal} lekë të reja. Totali
            konfirmohet në ofertën me shkrim, sipas gjendjes së pronës dhe shërbimeve shtesë.
          </p>
        </div>
        <QuoteButton href={offer} service="me-themel" placement="deep_cleaning_hero" size="xl">
          Kërko vlerësim
        </QuoteButton>
        <HeroWhatsApp service="me-themel" placement="deep_cleaning_hero" />
        <p>Fotot nuk janë të detyrueshme. Mund ta nisim me një telefonatë.</p>
      </PhotoHero>

      <PageBand id="cfare-eshte" title="Çfarë bëjmë" titleId="perfshihet-titulli">
        <p className="mt-6 max-w-[760px] text-xl text-pretty">{deepCleaning.overview.what}</p>
        <Stack>
          <PageBlock title={deepCleaning.overview.differsTitle}>
            <p className="max-w-[640px]">{deepCleaning.overview.differs}</p>
            <div className="mt-3 flex flex-wrap gap-x-8">
              {deepCleaning.overview.compare.map(pageLink).map((link) => (
                <TextLink key={link.href} href={link.href}>
                  {link.label}
                </TextLink>
              ))}
            </div>
          </PageBlock>
          <PageBlock id="cfare-perfshin" title="Çfarë përfshihet">
            <p className="mb-6 max-w-[640px]">
              Puna planifikohet sipas pronës suaj dhe përfshin edhe detajet që shpesh lihen pas dore: brenda dollapëve,
              prapa dhe poshtë mobilieve që lëvizen në mënyrë të sigurt, kornizat dhe bazamentet.
            </p>
            <ul className="border-t border-line">
              {included.map((item) => (
                <li key={item.label} className="border-b border-line py-5">
                  <h4 className="text-xl font-extrabold">{item.label}</h4>
                  <p className="mt-1.5 max-w-[640px]">{item.text}</p>
                </li>
              ))}
            </ul>
          </PageBlock>
          {/* Add-ons with their own price, never part of the m² rate. */}
          <PageBlock id="sherbime-shtese" title="Shërbime shtesë">
            <h4 className="text-xl font-extrabold">Divanët dhe dyshekët</h4>
            <div className="mt-1.5 max-w-[640px] space-y-4">
              <p>
                Shtoni larjen e divanëve, kolltuqeve, dyshekëve dhe tapeteve me makineri ekstraktimi. Çmimi shënohet
                veçmas në ofertë.
              </p>
              <p>
                Pëlhura nuk thahet menjëherë: koha varet nga materiali dhe ajrimi. Nëse ju duhen po atë ditë, na e
                thoni që ta planifikojmë.
              </p>
            </div>
          </PageBlock>
          <PageBlock title="Çfarë nuk përfshihet">
            <span className="sr-only">Këto nuk përfshihen:</span>
            <PlainList items={excluded} excluded />
          </PageBlock>
          <PageBlock id="para-pastrimit" title="Para pastrimit">
            <PlainList items={preparation} />
          </PageBlock>
        </Stack>
      </PageBand>

      {/* Renders nothing until a real, captioned file is configured. */}
      <FounderVideo placement="deep_cleaning" className={`mx-auto max-w-[1240px] py-14 ${gutter}`} />

      <PageBand tone="black" id="puna-jone" title="Nga puna jonë" titleId="puna-titulli">
        <GoogleRating className="mt-6" />
        <ul className="mt-9 grid gap-x-10 border-t border-line min-[820px]:grid-cols-3">
          {facts.map((fact) => (
            <li key={fact.title} className="border-b border-line py-5 min-[820px]:border-b-0">
              <p className="text-2xl leading-tight font-extrabold">{fact.title}</p>
              <p className="mt-1.5">{fact.text}</p>
            </li>
          ))}
        </ul>
        <Stack>
          {pairs.map((pair) => (
            <BeforeAfterPair key={pair.id} pair={pair} layout="large" />
          ))}
          <PageBlock
            title="Shikoni ekipin në punë"
            wide={
              <MediaColumns
                photos={latestApartmentPhotos.length > 0 ? latestApartmentPhotos : [photos.windowsTeam]}
                videos={[videos.teamBedroom]}
              />
            }
          >
            <p className="max-w-[640px]">
              Pamje reale nga punët e ekipit Limoni Cleaning: një pastrim me themel në një shtëpi me disa kate dhe
              pastrime pas punimeve. Tregojnë punën në proces, jo domosdoshmërisht rezultatin përfundimtar.
            </p>
          </PageBlock>
        </Stack>
        <TextLink href="/puna-jone" className="mt-10">
          Shikoni më shumë nga puna jonë
        </TextLink>
      </PageBand>

      <PageBand tone="lemon" id="cmimi" title="Si llogaritet çmimi" titleId="cmimi-titulli">
        <div className="mt-8 grid items-start gap-x-20 gap-y-12 min-[960px]:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <div className="max-w-[560px]">
              <p>Shembull për një banesë</p>
              <p className="mt-1 text-[clamp(24px,2.6vw,34px)] leading-tight font-extrabold">
                {DEEP_CLEAN_EXAMPLE_M2} m² × {DEEP_CLEAN_RATE_LEK} = {exampleTotal} lekë të reja
              </p>
              <p className="mt-2">
                Çmim fillestar; totali konfirmohet në ofertën me shkrim. {deepCleanExampleUnits}.
              </p>
            </div>
            <p className="max-w-[560px]">
              Çmimi fillestar vlen për pastrimin me themel të apartamenteve, shtëpive dhe vilave, ku jetohet ose që janë bosh.
              Zyrat, pastrimi pas ndërtimit dhe shërbimet e tjera marrin ofertën e tyre. Na dërgoni një video,
              sipërfaqen në m² dhe detajet në WhatsApp.
            </p>
            <QuoteButton
              href={offer}
              service="me-themel"
              placement="deep_cleaning_price"
              variant="onLemon"
              size="xl"
            >
              {offerCtaLabel}
            </QuoteButton>
          </div>
          <PriceCalculator />
        </div>
        <div className="[--color-line:var(--color-ink)]">
          <Stack>
            <PageBlock title="Çfarë mund ta ndryshojë totalin">
              <PlainList items={priceChanges} />
              <p className="mt-6 max-w-[640px]">
                Totalin e konfirmuar e merrni me shkrim, me të gjitha kostot, përpara se të rezervoni. Nuk ka tarifa të
                papritura në ditën e pastrimit.
              </p>
              <p className="mt-4">Prona është pas punimeve?</p>
              <TextLink href="/pastrim-pas-ndertimit-tirane">Shikoni pastrimin pas ndërtimit</TextLink>
            </PageBlock>
            <PageBlock id="vleresimi" title={assessmentBenefit}>
              <p className="mb-6 max-w-[640px]">{assessmentBenefitText}</p>
              <ul className="border-t border-line">
                {assessmentRoutes.map((route) => (
                  <li key={route.title} className="border-b border-line py-5">
                    <h4 className="text-xl font-extrabold">{route.title}</h4>
                    <p className="mt-1.5 max-w-[640px]">{route.text}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 max-w-[640px] space-y-4">
                <p>{visitNote}</p>
                <p>
                  Pastrimi rezervohet vetëm pasi të pranoni ofertën dhe të caktojmë bashkë datën. Ekipi sjell pajisjet
                  dhe solucionet.
                </p>
              </div>
            </PageBlock>
          </Stack>
        </div>
      </PageBand>

      <PageBand title="Pyetjet që na bëni më shpesh" titleId="pyetje-titulli">
        <div className="mt-9 border-t-2 border-ink">
          {deepCleanFaq.map((item, i) => (
            <FaqItem key={item.question} question={item.question} answer={item.answer} large defaultOpen={i === 0} />
          ))}
        </div>
        <TextLink href="/faq" className="mt-6">
          Të gjitha pyetjet
        </TextLink>
        <RelatedPages pages={deepCleaning.related.map(pageFor)} />
      </PageBand>

      <Closing
        light="Kërkoni vlerësim"
        bold="për pronën tuaj."
        text="Na tregoni për pronën. Planin dhe ofertën me shkrim jua dërgojmë pa pagesë."
        label={offerCtaLabel}
        service="me-themel"
        placement="deep_cleaning_closing"
      />
    </>
  );
}
