import Link from "next/link";
import type { ComponentType } from "react";
import { Section } from "@/components/Section";
import { Photo } from "@/components/Photo";
import { HeroReel } from "@/components/HeroReel";
import { RotatingWords } from "@/components/RotatingWords";
import { DisplayHeading } from "@/components/DisplayHeading";
import { QuoteButton } from "@/components/QuoteButton";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PhoneButton } from "@/components/PhoneButton";
import { Button } from "@/components/Button";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { FaqItem } from "@/components/FaqItem";
import { TextLink } from "@/components/TextLink";
import { Eyebrow } from "@/components/Eyebrow";
import { IconTile } from "@/components/IconTile";
import { FeatureCard } from "@/components/FeatureCard";
import { DarkBand } from "@/components/DarkBand";
import { Skyline } from "@/components/Skyline";
import {
  BedIcon,
  BuildingIcon,
  CalendarIcon,
  ChatIcon,
  CheckIcon,
  DocumentIcon,
  KeyIcon,
  MapPinIcon,
  GridIcon,
  UsersIcon,
  WindowIcon,
} from "@/components/icons";
import { FounderVideo } from "@/components/FounderVideo";
import { ReviewsCarousel } from "@/components/ReviewsCarousel";
import { BookingSection } from "@/components/booking/BookingSection";
import { faqArea, homeFaq, howItWorks } from "@/lib/content";
import { businessPath, serviceIndex, type ServiceSlug } from "@/lib/service-index";
import { bookingCtaLabel } from "@/lib/nav";
import { business } from "@/lib/business";
import { photos, videos, beforeAfter, naturalAspect } from "@/lib/photos";
import { assessmentBenefit } from "@/lib/assessment";
import { DEEP_CLEAN_RATE_LEK, deepCleanExampleLine } from "@/lib/quote";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Kompani pastrimi në Tiranë | Limoni Cleaning",
  absoluteTitle: true,
  description:
    "Pastrim për shtëpi, zyra dhe pallate në Tiranë dhe zonat përreth: pastrim me themel, pas ndërtimit, larje divanesh dhe pastrim i rregullt me kontratë. Kërkoni ofertë online ose në WhatsApp.",
  path: "/",
});

type Icon = ComponentType<{ className?: string }>;

const h2 = "mt-5 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.75rem]";
const lead = "mt-4 max-w-[60ch] text-xl text-[var(--fg-muted)]";

// Home services: each card a real photo from our work. Short names, not navLabels.
const homeCards: { key: ServiceSlug; title: string; text: string; photo: { src: string; alt: string } }[] = [
  { key: "apartamente", title: "Pastrim i rregullt", text: "Çdo javë ose çdo muaj", photo: photos.livingKitchenAfter },
  { key: "me-themel", title: "Pastrim me themel", text: "Çdo cep, edhe brenda dollapëve", photo: photos.steamGrout },
  { key: "vila", title: "Vila", text: "Kate, dhoma dhe xhama të mëdhenj", photo: photos.villaSalon },
  { key: "pas-ndertimit", title: "Pas ndërtimit ose rinovimit", text: "Pluhuri, xhamat dhe kornizat pas punimeve", photo: photos.constructionGlass },
  { key: "divane", title: "Larje divanesh dhe dyshekësh", text: "Me makinë ekstraktimi, në vend", photo: photos.armchairExtraction },
];

// Business band: each card goes to its own service page; only windows and façades, which have
// no page of their own, go to /per-biznese.
const businessCards: { href: string; title: string; text: string; icon: Icon }[] = [
  { href: serviceIndex.zyra.path, title: "Zyra dhe dyqane", text: "Me kontratë, sipas orarit tuaj.", icon: BuildingIcon },
  { href: serviceIndex.hotele.path, title: "Hotele dhe apart-hotele", text: "Dhomat dhe banjat mes mysafirëve, me staf shtesë sipas nevojës.", icon: BedIcon },
  { href: serviceIndex.airbnb.path, title: "Airbnb dhe qira ditore", text: "Pastrim pas çdo largimi.", icon: KeyIcon },
  { href: serviceIndex.ambiente.path, title: "Ambientet e pallatit", text: "Shkallë, holle dhe hyrje.", icon: UsersIcon },
  { href: businessPath, title: "Xhama dhe fasada", text: "Xhamat dhe vitrinat, nga brenda dhe nga jashtë. Fasadat, pas vlerësimit në vend.", icon: WindowIcon },
];

const stepIcons: Icon[] = [CalendarIcon, ChatIcon, DocumentIcon, CheckIcon];

const reasons = [
  {
    title: "E shihni punën para se të vendosni",
    text: "Fotot dhe videot në faqe janë nga punët tona, jo foto stoku.",
  },
  {
    title: "Çmimi shpjegohet që në fillim",
    text: `Pastrimi me themel nis nga ${DEEP_CLEAN_RATE_LEK} lekë të reja/m² për apartamente dhe vila. Oferta me shkrim tregon çdo punë, çdo shërbim shtesë dhe totalin.`,
  },
  {
    title: "Divanë dhe dyshekë sipas kërkesës",
    text: "Larjen e tyre mund ta shtoni te pastrimi me themel. Çmimi shënohet veçmas në ofertë.",
  },
  {
    title: assessmentBenefit,
    text: "Pa detyrim. Në ofertë shkruhet çfarë përfshihet dhe totali.",
  },
];

// Hero heading: "Pastërti për ... tuaj", one place at a time (confirmed services only).
const heroPlaces = [
  "shtëpinë tuaj",
  "zyrën tuaj",
  "hotelin tuaj",
  "vilën tuaj",
  "dyqanin tuaj",
  "pallatin tuaj",
] as const;
const heroSentence = "Pastërti për shtëpinë, zyrën, hotelin, vilën, dyqanin dhe pallatin tuaj";

/** Two soft static clouds behind the hero text. Decorative. */
function Clouds() {
  return (
    <svg viewBox="0 0 1200 220" className="pointer-events-none absolute inset-x-0 top-0 h-40 w-full sm:h-56" aria-hidden focusable="false" preserveAspectRatio="xMidYMin slice">
      <g fill="#FFFFFF" opacity={0.9}>
        <path d="M120 120a34 34 0 0 1 62-18 44 44 0 0 1 82 14 28 28 0 0 1 6 55H134a26 26 0 0 1-14-51Z" />
        <path d="M900 74a28 28 0 0 1 52-14 36 36 0 0 1 68 12 23 23 0 0 1 4 45H912a21 21 0 0 1-12-43Z" />
      </g>
    </svg>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero: light, the Tirana skyline along the street line, the work reel standing on it. */}
      <section data-hero className="relative -mt-[var(--header-offset)] overflow-hidden bg-gradient-to-b from-bg-warm via-bg-warm/60 to-bg pt-[var(--header-offset)]">
        <Clouds />
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-14 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="text-center lg:col-span-7 lg:text-left">
              <Eyebrow>Pastrim profesional në Tiranë</Eyebrow>
              <DisplayHeading as="h1" size="xl" className="mt-5" second={<RotatingWords words={heroPlaces} />}>
                <span className="sr-only">{heroSentence}. </span>
                <span aria-hidden>Pastërti për</span>
              </DisplayHeading>
              <p className="mx-auto mt-6 max-w-[48ch] text-xl text-text-muted lg:mx-0">
                Pastrim për shtëpi, zyra dhe pallate në Tiranë dhe zonat përreth. Ekip me mbi 10 vjet përvojë.
              </p>
              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <QuoteButton href="/kerko-oferte" placement="home_hero" jump>
                  {bookingCtaLabel}
                </QuoteButton>
                <WhatsAppButton placement="home_hero" size="lg">
                  Na shkruani në WhatsApp
                </WhatsAppButton>
              </div>
              <p className="mt-4 text-lg text-text-muted">
                Ose telefononi:{" "}
                <PhoneButton
                  placement="home_hero"
                  variant="link"
                  showIcon={false}
                  className="font-bold text-text! decoration-primary/40!"
                />
              </p>
            </div>
            <div className="lg:col-span-5">
              <HeroReel
                src={videos.workReel.src}
                poster={videos.workReel.poster}
                label={videos.workReel.label}
                className="mx-auto w-full max-w-[19rem] rounded-[1.75rem] shadow-[0_30px_60px_-30px_rgba(15,53,32,0.6)] ring-8 ring-white sm:max-w-sm"
              />
            </div>
          </div>
        </div>
        {/* Phones get the left half at full width (clock tower, Et'hem Bey, museum) so the
            landmarks stay readable; from sm up both halves sit side by side. */}
        <div className="relative -mt-4 flex sm:-mt-6" aria-hidden>
          <Skyline variant="hero-left" className="h-auto w-full sm:w-1/2" />
          <Skyline variant="hero-right" className="hidden h-auto w-1/2 sm:block" />
        </div>
      </section>

      {/* Services for the home */}
      <Section>
        <div className="text-center">
          <Eyebrow>Shërbimet tona</Eyebrow>
          <h2 className={h2}>Çfarë ju duhet?</h2>
          <p className={`${lead} mx-auto`}>
            Zgjidhni shërbimin. Në çdo faqe shihni çfarë përfshihet, foto nga puna dhe si llogaritet çmimi.
          </p>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {homeCards.map((card) => (
            <li key={card.key}>
              <FeatureCard
                href={serviceIndex[card.key].path}
                src={card.photo.src}
                alt={card.photo.alt}
                title={card.title}
                text={card.text}
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
              />
            </li>
          ))}
          <li>
            <FeatureCard href="/sherbime" icon={GridIcon} tint="warm" title="Të gjitha shërbimet" text="Krahasoni çfarë përfshin secili shërbim." />
          </li>
        </ul>
      </Section>

      {/* Businesses */}
      <DarkBand aria-labelledby="biznese-title">
        <div className="text-center">
          <Eyebrow onDark>Për biznesin</Eyebrow>
          <h2 id="biznese-title" className={`${h2} text-white`}>
            Jeni kompani?
          </h2>
          <p className={`${lead} mx-auto`}>
            Pastrim i rregullt me kontratë për zyra, dyqane, hotele dhe pallate. Punojmë çdo ditë të javës, edhe në
            fundjavë, sipas orarit tuaj.
          </p>
        </div>
        <ul className="mt-12 flex flex-wrap justify-center gap-4">
          {businessCards.map((card) => (
            <li key={card.title} className="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]">
              <Link
                href={card.href}
                className="group flex h-full gap-4 rounded-2xl border border-primary-mid bg-primary p-5 transition-colors hover:border-primary-light hover:bg-primary-soft sm:p-6"
              >
                <IconTile icon={card.icon} onDark />
                <span>
                  <span className="block text-xl font-bold text-white">{card.title}</span>
                  <span className="mt-1 block text-lg text-text-on-dark-muted">{card.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button href={`${businessPath}#rezervo`} variant="secondary" size="lg">
            Merrni ofertë për biznesin tuaj
          </Button>
          <a
            href={`tel:${business.phoneE164}`}
            className="inline-flex min-h-12 items-center px-3 text-lg font-semibold text-white underline decoration-accent/60 decoration-2 underline-offset-8 hover:decoration-accent"
          >
            Telefononi {business.phoneDisplay}
          </a>
        </div>
      </DarkBand>

      {/* How it works (the "Si funksionon" nav item lands here) */}
      <Section id="si-funksionon" className="scroll-mt-[var(--header-offset)]">
        <div className="text-center">
          <Eyebrow>Si funksionon</Eyebrow>
          <h2 className={h2}>Katër hapa deri te dita e pastrimit</h2>
        </div>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {howItWorks.map((step, i) => (
            <li key={step.title} className="rounded-3xl border border-border bg-bg-muted p-6">
              <IconTile icon={stepIcons[i] ?? CheckIcon} />
              <p className="mt-5 text-xl font-bold">{step.title}</p>
              <p className="mt-2 text-lg text-text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Why Limoni */}
      <Section tone="muted">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Eyebrow>Pse Limoni</Eyebrow>
            <h2 className={h2}>Çfarë merrni nga ne</h2>
            <dl className="mt-8 grid grid-cols-2 gap-4">
              <div className="flex flex-col rounded-2xl bg-bg p-5 ring-1 ring-border">
                <dt className="text-lg text-text-muted">prona të pastruara</dt>
                <dd className="order-first text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">50+</dd>
              </div>
              <div className="flex flex-col rounded-2xl bg-bg p-5 ring-1 ring-border">
                <dt className="text-lg text-text-muted">vjet përvojë e ekipit</dt>
                <dd className="order-first text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">10+</dd>
              </div>
            </dl>
            <ul className="mt-8 space-y-6">
              {reasons.map((r) => (
                <li key={r.title} className="flex gap-4">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-accent">
                    <CheckIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xl font-bold">{r.title}</p>
                    <p className="mt-1 max-w-[60ch] text-lg text-text-muted">{r.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-md rounded-[2rem] bg-bg p-3 ring-1 ring-border lg:col-span-5 lg:max-w-none">
            <Photo
              src={photos.showerTeam.src}
              alt={photos.showerTeam.alt}
              aspect={naturalAspect(photos.showerTeam)}
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="overflow-hidden rounded-[1.5rem]"
            />
          </div>
        </div>
      </Section>

      {/* Proof: before and after */}
      <Section>
        <div className="text-center">
          <Eyebrow>Puna jonë</Eyebrow>
          <h2 className={h2}>Para dhe pas</h2>
          <p className={`${lead} mx-auto`}>Pamje nga punët tona, pa filtra.</p>
        </div>
        <div className="mx-auto mt-10 max-w-4xl rounded-[2rem] bg-bg-muted p-3 sm:p-4">
          <BeforeAfterSlider {...beforeAfter} className="[&_p]:px-2" />
        </div>
        <div className="mx-auto mt-5 grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="rounded-[2rem] bg-bg-muted p-3">
            <Photo
              src={photos.drainBefore.src}
              alt={photos.drainBefore.alt}
              caption="Sifoni i dushit para pastrimit"
              aspect={naturalAspect(photos.drainBefore)}
              sizes="(min-width: 640px) 45vw, 100vw"
            />
          </div>
          <div className="rounded-[2rem] bg-bg-muted p-3">
            <Photo
              src={photos.drainAfter.src}
              alt={photos.drainAfter.alt}
              caption="I njëjti sifon pas pastrimit"
              aspect={naturalAspect(photos.drainAfter)}
              sizes="(min-width: 640px) 45vw, 100vw"
            />
          </div>
        </div>
        <div className="mt-8 text-center">
          <Button href="/puna-jone" variant="primary" size="lg">
            Shikoni më shumë nga puna jonë
          </Button>
        </div>
      </Section>

      {/* Real reviews only (lib/reviews.ts); renders nothing while there are none */}
      <ReviewsCarousel />

      {/* The one public price */}
      <Section flush className="pb-16 sm:pb-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-bg-warm px-6 py-10 ring-1 ring-accent/40 sm:px-12 sm:py-14">
          <div className="max-w-3xl">
            <Eyebrow className="bg-bg!">Çmimi</Eyebrow>
            <h2 className={h2}>Pastrim me themel për apartamente dhe vila: nga {DEEP_CLEAN_RATE_LEK} lekë të reja/m²</h2>
            <p className="mt-4 text-xl">
              Për shembull, {deepCleanExampleLine}. Ky është çmim fillestar; totali konfirmohet në ofertën me shkrim.
              Larja e divanëve, dyshekëve dhe tapeteve shtohet sipas kërkesës, me ofertën e vet.
            </p>
            <p className="mt-3 text-lg text-text-muted">
              Për shërbimet e tjera, na dërgoni në WhatsApp një video, sipërfaqen në m² dhe detajet, dhe ju përgatisim
              ofertën falas.
            </p>
            <TextLink href={serviceIndex["me-themel"].path} className="mt-5 text-primary">
              Shikoni çfarë përfshihet
            </TextLink>
          </div>
        </div>
      </Section>

      {/* Service area, with the skyline as the street line */}
      <section className="bg-bg">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <IconTile icon={MapPinIcon} />
            <div className="max-w-3xl">
              <h2 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">Ku punojmë</h2>
              <p className="mt-3 text-xl text-text-muted">{faqArea.answer}</p>
              <TextLink href={business.googleMapsUrl} className="mt-3 text-primary">
                Na gjeni në Google Maps
              </TextLink>
            </div>
          </div>
        </div>
        <Skyline variant="band" className="mt-6 h-28 w-full sm:h-auto" />
      </section>

      {/* FAQ */}
      <Section tone="muted">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <Eyebrow>Pyetje</Eyebrow>
            <h2 className={h2}>Pyetje të shpeshta</h2>
          </div>
          <div className="mt-8 rounded-3xl bg-bg px-5 ring-1 ring-border sm:px-8">
            {homeFaq.map((f) => (
              <FaqItem key={f.question} question={f.question} answer={f.answer} />
            ))}
          </div>
          <div className="mt-6 text-center">
            <TextLink href="/faq" className="text-primary">
              Të gjitha pyetjet
            </TextLink>
          </div>
        </div>
      </Section>

      {/* Founder video: renders nothing until a real, captioned file is configured. */}
      <FounderVideo placement="home" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" />

      <BookingSection />
    </>
  );
}
