import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuoteButton } from "@/components/QuoteButton";
import { FaqItem } from "@/components/FaqItem";
import { FounderVideo } from "@/components/FounderVideo";
import { BookingSection } from "@/components/booking/BookingSection";
import { Photo } from "@/components/Photo";
import { PortfolioVideo } from "@/components/PortfolioVideo";
import { Section } from "@/components/Section";
import { TextLink } from "@/components/TextLink";
import { TrackView } from "@/components/TrackView";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Eyebrow } from "@/components/Eyebrow";
import { IconTile } from "@/components/IconTile";
import { DarkBand } from "@/components/DarkBand";
import { Skyline } from "@/components/Skyline";
import {
  BedIcon,
  ChatIcon,
  CheckIcon,
  DocumentIcon,
  HomeIcon,
  MinusIcon,
  SofaIcon,
  BucketIcon,
  ClipboardIcon,
  DropIcon,
  UsersIcon,
  WindowIcon,
} from "@/components/icons";
import { photos, videos, naturalAspect } from "@/lib/photos";
import { latestApartmentPhotos, latestApartmentVideos } from "@/lib/latest-project-media";
import { getService, pageLink } from "@/lib/services";
import { pageGroupTitle } from "@/lib/service-index";
import { deepCleanFaq } from "@/lib/content";
import { assessmentBenefit, assessmentBenefitText, assessmentRoutes, visitNote } from "@/lib/assessment";
import {
  DEEP_CLEAN_EXAMPLE_M2,
  DEEP_CLEAN_RATE_LEK,
  deepCleanExampleTotal as exampleTotal,
  deepCleanExampleUnits,
} from "@/lib/quote";
import { JsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";

const deepCleaning = getService("me-themel");
const compare = deepCleaning.overview.compare.map(pageLink);

// Keep the current photography in place until the new phone files are converted and
// committed. The new images depict post-construction cleaning, and are captioned as such.
const heroPhoto = latestApartmentPhotos[0] ?? photos.windowsTeam;
const detailPhoto = latestApartmentPhotos[1] ?? photos.kitchen;
const detailVideo = latestApartmentVideos[0] ?? videos.teamBedroom;

const breadcrumbs = [
  { name: "Kryefaqja", path: "/" },
  { name: "Shërbimet", path: "/sherbime" },
  { name: "Pastrim me themel", path: "/pastrim-me-themel-tirane" },
];

const included = [
  {
    label: "Kuzhina",
    icon: HomeIcon,
    text: "Banakët, dollapët nga brenda, furra, frigoriferi dhe sipërfaqet e përdorimit të përditshëm.",
  },
  {
    label: "Banja",
    icon: DropIcon,
    text: "Pllakat, lavamanët, dushi, tualeti, pasqyrat dhe zonat ku grumbullohen papastërtitë.",
  },
  {
    label: "Dhomat",
    icon: BedIcon,
    text: "Dyshemetë, mobiliet, dyert, kornizat, bazamentet dhe këndet që nuk pastrohen çdo ditë.",
  },
  {
    label: "Xhamat dhe detajet",
    icon: WindowIcon,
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

const h2 = "text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.5rem]";
/** Rounded white frame around real photos, as on the homepage and the service pages. */
const frame = "rounded-[1.75rem] bg-bg p-2.5 ring-1 ring-border [&>figure>div]:rounded-[1.25rem]";
const routeIcons = [ChatIcon, DocumentIcon, HomeIcon];

function Bullet({ children, minus = false }: { children: React.ReactNode; minus?: boolean }) {
  return (
    <li className="flex gap-3 text-lg">
      {minus ? (
        <MinusIcon className="mt-1 h-5 w-5 shrink-0 text-text-on-dark-muted" />
      ) : (
        <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-accent" />
      )}
      <span>{children}</span>
    </li>
  );
}

export function ResidentialDeepCleaningLanding() {
  return (
    <>
      <JsonLd data={serviceJsonLd(deepCleaning.h1, deepCleaning.intro, deepCleaning.path)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <TrackView service="me-themel" />

      {/* Hero: outcome, honest starting price, the two actions. Nothing here needs the video. */}
      <section className="relative -mt-[var(--header-offset)] overflow-hidden bg-gradient-to-b from-bg-warm via-bg-warm/50 to-bg pt-[var(--header-offset)]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
          <Breadcrumbs items={breadcrumbs} />
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <Eyebrow>{pageGroupTitle("me-themel")}</Eyebrow>
              <h1 className="mt-5 max-w-2xl text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
                Pastrim me themel në Tiranë, deri në detaj
              </h1>
              <p className="mt-5 max-w-xl text-xl text-text-muted">
                Kuzhina, banja, xhamat dhe vendet që pastrimi i përditshëm nuk i arrin. Divanët, dyshekët dhe tapetet
                shtohen sipas kërkesës.
              </p>
              <div className="mt-6 max-w-xl rounded-3xl bg-bg p-5 ring-1 ring-accent/40 sm:p-6">
                <p className="text-2xl font-extrabold tracking-tight">
                  Apartamente dhe vila: nga {DEEP_CLEAN_RATE_LEK} lekë të reja/m²
                </p>
                <p className="mt-1 text-text-muted">
                  Për shembull, {DEEP_CLEAN_EXAMPLE_M2} m² × {DEEP_CLEAN_RATE_LEK} = {exampleTotal} lekë të reja. Totali
                  konfirmohet në ofertën me shkrim, sipas gjendjes së pronës dhe shërbimeve shtesë.
                </p>
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <QuoteButton href="/kerko-oferte?sherbimi=me-themel" service="me-themel" placement="deep_cleaning_hero" jump>
                  Kërko vlerësim
                </QuoteButton>
                <WhatsAppButton service="me-themel" placement="deep_cleaning_hero" variant="outline" size="lg">
                  Na shkruani në WhatsApp
                </WhatsAppButton>
              </div>
              <p className="mt-4 text-base text-text-muted">
                Fotot nuk janë të detyrueshme. Mund ta nisim me një telefonatë.
              </p>
            </div>
            <div className={`${frame} p-3! shadow-[0_30px_60px_-34px_rgba(15,53,32,0.55)] lg:col-span-5`}>
              <Photo
                src={heroPhoto.src}
                alt={heroPhoto.alt}
                caption={heroPhoto.caption}
                aspect={naturalAspect(heroPhoto)}
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="[&>div]:overflow-hidden [&>div]:rounded-[1.25rem]"
                priority
              />
            </div>
          </div>
        </div>
        <Skyline variant="band" className="mt-10 h-24 w-full sm:mt-12 sm:h-36" />
      </section>

      <Section className="py-10! sm:py-14!">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: HomeIcon, title: "50+ prona", text: "të pastruara nga ekipi ynë" },
            { icon: UsersIcon, title: "Mbi 10 vjet përvojë", text: "në punën e anëtarëve të ekipit" },
            { icon: BucketIcon, title: "Pajisje profesionale", text: "për pastrimin me kujdes të sipërfaqeve të përshtatshme" },
          ].map((stat) => (
            <div key={stat.title} className="flex gap-4 rounded-3xl bg-bg-muted p-5 sm:p-6">
              <IconTile icon={stat.icon} />
              <div>
                <p className="text-xl font-extrabold text-primary">{stat.title}</p>
                <p className="mt-1 text-base text-text-muted">{stat.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* What the service is and how it differs from regular and post-construction cleaning. */}
      <Section id="cfare-eshte" className="pt-0!">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl bg-bg-muted p-6 sm:p-8">
            <IconTile icon={ClipboardIcon} />
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">Çfarë bëjmë</h2>
            <p className="mt-3 text-lg text-text-muted">{deepCleaning.overview.what}</p>
          </div>
          <div className="rounded-3xl bg-bg-warm p-6 ring-1 ring-accent/30 sm:p-8">
            <IconTile icon={HomeIcon} />
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">{deepCleaning.overview.differsTitle}</h2>
            <p className="mt-3 text-lg text-text-muted">{deepCleaning.overview.differs}</p>
            <p className="mt-3 flex flex-wrap gap-x-6">
              {compare.map((link) => (
                <TextLink key={link.href} href={link.href} className="text-primary">
                  {link.label}
                </TextLink>
              ))}
            </p>
          </div>
        </div>
      </Section>

      {/* What's included. Upholstery is an add-on and has its own section below. */}
      <Section id="cfare-perfshin" tone="muted">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow className="bg-bg!">Në paketë</Eyebrow>
          <h2 className={`mt-5 ${h2}`}>Çfarë përfshihet</h2>
          <p className="mt-4 text-xl text-text-muted">
            Puna planifikohet sipas pronës suaj dhe përfshin edhe detajet që shpesh lihen pas dore: brenda
            dollapëve, prapa dhe poshtë mobilieve që lëvizen në mënyrë të sigurt, kornizat dhe bazamentet.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {included.map((item) => (
            <div key={item.label} className="rounded-3xl bg-bg p-6 ring-1 ring-border">
              <IconTile icon={item.icon} />
              <h3 className="mt-5 text-xl font-bold">{item.label}</h3>
              <p className="mt-3 text-text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Add-ons with their own price, never part of the m² rate. */}
      <Section id="sherbime-shtese" className="scroll-mt-[var(--header-offset)] pb-0!">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className={h2}>Shërbime shtesë</h2>
        </div>
        <div className="mt-8 flex flex-col gap-5 rounded-3xl bg-bg-warm p-6 ring-1 ring-accent/30 sm:flex-row sm:p-8">
          <IconTile icon={SofaIcon} />
          <div>
            <h3 className="text-xl font-bold">Divanët dhe dyshekët</h3>
            <p className="mt-3">
              Shtoni larjen e divanëve, kolltuqeve, dyshekëve dhe tapeteve me makineri ekstraktimi. Çmimi shënohet
              veçmas në ofertë.
            </p>
            <p className="mt-3 text-text-muted">
              Pëlhura nuk thahet menjëherë: koha varet nga materiali dhe ajrimi. Nëse ju duhen po atë ditë, na e
              thoni që ta planifikojmë.
            </p>
          </div>
        </div>
      </Section>

      {/* How the price works: one worked example, what changes it, where it doesn't apply. */}
      <Section id="cmimi">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl bg-bg-warm p-6 ring-1 ring-accent/30 sm:p-8">
            <Eyebrow className="bg-bg!">Çmimi</Eyebrow>
            <h2 className={`mt-5 ${h2}`}>Si llogaritet çmimi</h2>
            <div className="mt-7 rounded-2xl bg-bg p-6 ring-1 ring-border">
              <p className="text-text-muted">Shembull për një banesë</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {DEEP_CLEAN_EXAMPLE_M2} m² × {DEEP_CLEAN_RATE_LEK} = {exampleTotal} lekë të reja
              </p>
              <p className="mt-3 text-text-muted">
                Çmim fillestar; totali konfirmohet në ofertën me shkrim. {deepCleanExampleUnits}.
              </p>
            </div>
            <p className="mt-5 text-text-muted">
              Çmimi fillestar vlen për pastrimin me themel të apartamenteve dhe vilave, ku jetohet ose që janë bosh.
              Zyrat, pastrimi pas ndërtimit dhe shërbimet e tjera marrin ofertën e tyre. Na dërgoni një video,
              sipërfaqen në m² dhe detajet në WhatsApp.
            </p>
          </div>
          <div className="rounded-3xl bg-bg-muted p-6 sm:p-8">
            <h3 className="text-2xl font-bold tracking-tight">Çfarë mund ta ndryshojë totalin</h3>
            <ul className="mt-5 space-y-3">
              {priceChanges.map((item) => (
                <li key={item} className="flex gap-3 text-lg">
                  <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-text-muted">
              Totalin e konfirmuar e merrni me shkrim, me të gjitha kostot, përpara se të rezervoni. Nuk ka tarifa të
              papritura në ditën e pastrimit.
            </p>
            <p className="mt-4">
              Prona është pas punimeve?{" "}
              <TextLink href="/pastrim-pas-ndertimit-tirane" className="text-primary">
                Shikoni pastrimin pas ndërtimit
              </TextLink>
            </p>
          </div>
        </div>
      </Section>

      {/* Founder video: renders nothing until a real, captioned file is configured. */}
      <FounderVideo placement="deep_cleaning" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8" />

      <Section id="puna-jone" className="pt-0!">
        <div className="max-w-3xl">
          <Eyebrow>Puna jonë</Eyebrow>
          <h2 className={`mt-5 ${h2}`}>Shikoni ekipin në punë</h2>
          <p className="mt-4 text-xl text-text-muted">
            Pamje reale nga punët e ekipit Limoni Cleaning: një pastrim me themel në një shtëpi me disa kate dhe pastrime
            pas punimeve. Tregojnë punën në proces, jo domosdoshmërisht rezultatin përfundimtar.
          </p>
        </div>
        <div className="mt-9 grid grid-cols-2 items-start gap-3 sm:gap-6 lg:grid-cols-3">
          <div className={frame}>
            <Photo
              src={detailPhoto.src}
              alt={detailPhoto.alt}
              caption={detailPhoto.caption}
              aspect={naturalAspect(detailPhoto)}
              sizes="(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw"
            />
          </div>
          <div className={frame}>
            <Photo
              src={photos.steamFrame.src}
              alt={photos.steamFrame.alt}
              caption={photos.steamFrame.caption}
              aspect={naturalAspect(photos.steamFrame)}
              sizes="(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw"
            />
          </div>
          <div className={`${frame} col-span-2 mx-auto w-full max-w-64 sm:col-span-1 sm:max-w-sm`}>
            <PortfolioVideo
              src={detailVideo.src}
              poster={detailVideo.poster}
              caption={detailVideo.caption}
              label={detailVideo.label}
            />
          </div>
        </div>
        <TextLink href="/puna-jone" className="mt-7 text-primary">
          Shikoni më shumë nga puna jonë
        </TextLink>
      </Section>

      {/* The customer benefit for asking: a deliverable, prepared after the assessment. */}
      <Section tone="muted" id="vleresimi">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow className="bg-bg!">Vlerësimi</Eyebrow>
          <h2 className={`mt-5 ${h2}`}>{assessmentBenefit}</h2>
          <p className="mt-4 text-xl text-text-muted">{assessmentBenefitText}</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {assessmentRoutes.map((route, i) => (
            <div key={route.title} className="rounded-3xl bg-bg p-6 ring-1 ring-border">
              <IconTile icon={routeIcons[i % routeIcons.length]} />
              <h3 className="mt-5 text-xl font-bold">{route.title}</h3>
              <p className="mt-3 text-text-muted">{route.text}</p>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-8 max-w-3xl text-center">
          <p className="text-text-muted">{visitNote}</p>
          <p className="mt-3 text-text-muted">
            Pastrimi rezervohet vetëm pasi të pranoni ofertën dhe të caktojmë bashkë datën. Ekipi sjell pajisjet dhe
            solucionet.
          </p>
        </div>
      </Section>

      <DarkBand id="para-pastrimit" aria-labelledby="para-pastrimit-title" className="scroll-mt-[var(--header-offset)]">
        <div className="text-center">
          <Eyebrow onDark>Para ofertës</Eyebrow>
          <h2 id="para-pastrimit-title" className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-[2.5rem]">
            Para se të kërkoni ofertë
          </h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-primary-mid bg-primary p-6 sm:p-7">
            <h3 className="text-xl font-bold text-white">Çfarë nuk përfshihet</h3>
            <span className="sr-only">Këto nuk përfshihen:</span>
            <ul className="mt-4 space-y-3">
              {excluded.map((item) => (
                <Bullet key={item} minus>
                  {item}
                </Bullet>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-primary-mid bg-primary p-6 sm:p-7">
            <h3 className="text-xl font-bold text-white">Para pastrimit</h3>
            <ul className="mt-4 space-y-3">
              {preparation.map((item) => (
                <Bullet key={item}>{item}</Bullet>
              ))}
            </ul>
          </div>
        </div>
      </DarkBand>

      <Section tone="muted">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <Eyebrow className="bg-bg!">Pyetje</Eyebrow>
            <h2 className={`mt-5 ${h2}`}>Pyetjet që na bëni më shpesh</h2>
          </div>
          <div className="mt-8 rounded-3xl bg-bg px-5 ring-1 ring-border sm:px-8">
            {deepCleanFaq.map((item) => (
              <FaqItem key={item.question} question={item.question} answer={item.answer} />
            ))}
          </div>
          <div className="mt-6 text-center">
            <TextLink href="/faq" className="text-primary">
              Të gjitha pyetjet
            </TextLink>
          </div>
        </div>
      </Section>

      <BookingSection
        preset="me-themel"
        title="Kërkoni vlerësim për pronën tuaj"
        intro="Zgjidhni datën që ju përshtatet dhe na tregoni për pronën. Çmimin fillestar e shihni para se ta dërgoni; planin dhe ofertën me shkrim jua dërgojmë pa pagesë."
      />
    </>
  );
}
