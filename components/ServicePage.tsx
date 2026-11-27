import { Section } from "./Section";
import { Breadcrumbs } from "./Breadcrumbs";
import { LeadActions } from "./LeadActions";
import { Photo } from "./Photo";
import { PortfolioVideo, framedVideo } from "./PortfolioVideo";
import { FaqItem } from "./FaqItem";
import { BookingSection } from "./booking/BookingSection";
import { TextLink } from "./TextLink";
import { Checklist } from "./Checklist";
import { PracticalInfo } from "./PracticalInfo";
import { TrackView } from "./TrackView";
import { Eyebrow } from "./Eyebrow";
import { IconTile } from "./IconTile";
import { FeatureCard } from "./FeatureCard";
import { Skyline } from "./Skyline";
import { BuildingIcon, CameraIcon, CheckIcon, ClipboardIcon, HomeIcon, InfoIcon } from "./icons";
import {
  businessPage,
  cardImage,
  pageImageSrcs,
  getService,
  pageLink,
  type ServicePageContent,
  type ServiceSection,
  type ServiceSlug,
} from "@/lib/services";
import { pageGroupTitle, type PageKey } from "@/lib/service-index";
import { naturalAspect } from "@/lib/photos";
import { latestApartmentPhotos, latestApartmentVideos } from "@/lib/latest-project-media";
import { JsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";

export function ServicePage({ slug }: { slug: ServiceSlug }) {
  return <ServicePageView page={getService(slug)} />;
}

const h2 = "text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.5rem]";
const businessKeys: PageKey[] = ["biznese", "zyra", "airbnb", "hotele", "ambiente"];
/** Rounded white frame around real photos, as on the homepage. */
const frame = "rounded-[1.75rem] bg-bg p-2.5 ring-1 ring-border";

function pageFor(key: PageKey): ServicePageContent {
  return key === "biznese" ? businessPage : getService(key);
}

// Fixed parts: breadcrumbs, hero, the overview (what the service is and how it differs from the
// nearest other kind of cleaning), the page's own sections in its own order, the related pages as
// cards, the FAQ (only with 3+ entries) and the booking section.
// Used by every service page and by /per-biznese (which sits outside "Shërbimet").
export function ServicePageView({ page }: { page: ServicePageContent }) {
  const breadcrumbItems = [
    { name: "Kryefaqja", path: "/" },
    ...(page.key === "biznese" ? [] : [{ name: "Shërbimet", path: "/sherbime" }]),
    { name: page.navLabel, path: page.path },
  ];
  const related = page.related.map(pageFor);
  const shownImages = pageImageSrcs(page);
  const compare = page.overview.compare.map(pageLink);
  const { hero, heroVideo } = page;
  const hasMedia = !!(hero || heroVideo);

  return (
    <>
      <JsonLd data={serviceJsonLd(page.h1, page.intro, page.path)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <TrackView service={page.key} />

      {/* Hero: light warm wash, the Tirana skyline as the street line under it. */}
      <section className="relative -mt-[var(--header-offset)] overflow-hidden bg-gradient-to-b from-bg-warm via-bg-warm/50 to-bg pt-[var(--header-offset)]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
          <Breadcrumbs items={breadcrumbItems} />
          <div className={hasMedia ? "grid items-center gap-10 lg:grid-cols-12 lg:gap-14" : "max-w-3xl"}>
            <div className={hasMedia ? "lg:col-span-7" : ""}>
              <Eyebrow>{pageGroupTitle(page.key)}</Eyebrow>
              <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
                {page.h1}
              </h1>
              <p className="mt-5 max-w-xl text-xl text-text-muted">{page.intro}</p>
              <LeadActions service={page.key} label={page.ctaLabel} placement={`service_${page.key}_hero`} className="mt-8" />
            </div>
            {hero && (
              <div
                className={`${frame} p-3! shadow-[0_30px_60px_-34px_rgba(15,53,32,0.55)] lg:col-span-5 ${
                  hero.ratio === "4/3" ? "" : "mx-auto w-full max-w-sm lg:max-w-none"
                }`}
              >
                <Photo
                  src={hero.src}
                  alt={hero.alt}
                  aspect={naturalAspect(hero)}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="overflow-hidden rounded-[1.25rem]"
                  priority
                />
              </div>
            )}
            {!hero && heroVideo && (
              <PortfolioVideo
                src={heroVideo.src}
                poster={heroVideo.poster}
                caption={heroVideo.caption}
                label={heroVideo.label}
                className="mx-auto w-full max-w-xs lg:col-span-5"
              />
            )}
          </div>
        </div>
        <Skyline variant="band" className="mt-10 h-24 w-full sm:mt-12 sm:h-36" />
      </section>

      <Section id="cfare-eshte">
        {/* The longer text gets the wider column, so neither card is left half empty. */}
        <div
          className={`grid gap-5 ${
            page.overview.what.length > page.overview.differs.length ? "lg:grid-cols-[3fr_2fr]" : "lg:grid-cols-[2fr_3fr]"
          }`}
        >
          <div className="rounded-3xl bg-bg-muted p-6 sm:p-8">
            <IconTile icon={ClipboardIcon} />
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">Çfarë bëjmë</h2>
            <p className="mt-3 text-lg text-text-muted">{page.overview.what}</p>
          </div>
          <div className="rounded-3xl bg-bg-warm p-6 ring-1 ring-accent/30 sm:p-8">
            <IconTile icon={businessKeys.includes(page.key) ? BuildingIcon : HomeIcon} />
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">{page.overview.differsTitle}</h2>
            <p className="mt-3 text-lg text-text-muted">{page.overview.differs}</p>
            {compare.length > 0 && (
              <p className="mt-3 flex flex-wrap gap-x-6">
                {compare.map((link) => (
                  <TextLink key={link.href} href={link.href} className="text-primary">
                    {link.label}
                  </TextLink>
                ))}
              </p>
            )}
          </div>
        </div>
      </Section>

      {page.sections.map((section, i) => (
        <SectionBlock key={`${section.kind}-${i}`} section={section} />
      ))}

      {page.key === "pas-ndertimit" && (latestApartmentPhotos.length > 0 || latestApartmentVideos.length > 0) && (
        <Section tone="muted" id="apartament-i-ri-tetor-2026">
          <div className="max-w-3xl">
            <Eyebrow className="bg-bg!">Puna jonë</Eyebrow>
            <h2 className={`mt-5 ${h2}`}>Pastrimi i një apartamenti të ri në Tiranë</h2>
            <p className="mt-4 text-lg text-text-muted">
              Në fotot dhe videot e tetorit shikoni ekipin gjatë pastrimit të pjesëve të larta,
              pllakave dhe detajeve të banjës. Pamjet janë gjatë punës, jo foto të rezultatit final.
            </p>
          </div>
          {/* Columns, not a grid: portrait clips and landscape photos keep their own shape without leaving holes. */}
          <div className="mt-9 -mb-5 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
            {latestApartmentPhotos.map((photo) => (
              <div key={photo.src} className={frame}>
                <Photo
                  src={photo.src}
                  alt={photo.alt}
                  caption={photo.caption}
                  aspect={naturalAspect(photo)}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="[&>div]:rounded-[1.25rem] [&_figcaption]:px-2 [&_figcaption]:pb-1"
                />
              </div>
            ))}
            {latestApartmentVideos.map((video) => (
              <div key={video.src} className={`${frame} ${framedVideo}`}>
                <PortfolioVideo src={video.src} poster={video.poster} caption={video.caption} label={video.label} />
              </div>
            ))}
          </div>
        </Section>
      )}

      {page.practical && <PracticalInfo info={page.practical} />}

      <Section>
        <div className="text-center">
          <Eyebrow>Shërbime të tjera</Eyebrow>
          <h2 className={`mt-5 ${h2}`}>Mund t&apos;ju interesojë edhe</h2>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((other) => {
            const card = cardImage(other);
            // A photo the page already shows would repeat; the card falls back to its icon panel.
            const img = card && !shownImages.has(card.src) ? card : undefined;
            return (
              <li key={other.path}>
                <FeatureCard
                  href={other.path}
                  title={other.navLabel}
                  text={other.summary}
                  src={img?.src}
                  alt={img?.alt}
                  icon={businessKeys.includes(other.key) ? BuildingIcon : HomeIcon}
                />
              </li>
            );
          })}
          <li>
            <FeatureCard
              href="/puna-jone"
              icon={CameraIcon}
              tint="warm"
              title="Puna jonë"
              text="Foto dhe video nga punët tona në Tiranë."
            />
          </li>
        </ul>
      </Section>

      {page.faq.length >= 3 && (
        <Section tone="muted">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <Eyebrow className="bg-bg!">Pyetje</Eyebrow>
              <h2 className={`mt-5 ${h2}`}>Pyetje për këtë shërbim</h2>
            </div>
            <div className="mt-8 rounded-3xl bg-bg px-5 ring-1 ring-border sm:px-8 [&>details:last-child]:border-b-0">
              {page.faq.map((entry) => (
                <FaqItem key={entry.question} question={entry.question} answer={entry.answer} />
              ))}
            </div>
            <div className="mt-6 text-center">
              <TextLink href="/faq" className="text-primary">
                Të gjitha pyetjet
              </TextLink>
            </div>
          </div>
        </Section>
      )}

      <BookingSection preset={page.key === "biznese" ? undefined : page.key} intro={page.closer?.text} />
    </>
  );
}

function SectionBlock({ section }: { section: ServiceSection }) {
  switch (section.kind) {
    case "checklist":
      return (
        <Section id={section.id} className="pt-0! sm:pt-0!">
          <div className="rounded-[2rem] bg-bg-muted p-6 sm:p-10">
            <h2 className={h2}>{section.title}</h2>
            <div className="mt-7 rounded-2xl bg-bg p-5 ring-1 ring-border sm:p-7">
              <Checklist items={section.items} />
            </div>
            {section.note && <p className="mt-5 text-lg text-text-muted">{section.note}</p>}
          </div>
        </Section>
      );

    case "steps":
      return (
        <Section id={section.id}>
          <div className="text-center">
            <Eyebrow>Si punojmë</Eyebrow>
            <h2 className={`mt-5 ${h2}`}>{section.title}</h2>
            {section.intro && <p className="mx-auto mt-4 max-w-2xl text-xl text-text-muted">{section.intro}</p>}
          </div>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {section.steps.map((step) => (
              <li key={step.title} className="rounded-3xl border border-border bg-bg-muted p-6">
                <IconTile icon={CheckIcon} />
                <p className="mt-5 text-xl font-bold">{step.title}</p>
                <p className="mt-2 text-lg text-text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </Section>
      );

    case "photoStory": {
      const [main, ...rest] = section.photos;
      const small = main.lowRes;
      return (
        <Section id={section.id}>
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <h2 className={h2}>{section.title}</h2>
              <p className="mt-4 text-lg text-text-muted">{section.text}</p>
            </div>
            <div className={`grid items-start gap-5 lg:col-span-7 ${rest.length ? "sm:grid-cols-2" : ""}`}>
              <div className={`${frame} ${small ? "mx-auto w-full max-w-xs" : ""}`}>
                <Photo
                  src={main.src}
                  alt={main.alt}
                  caption={main.caption}
                  aspect={naturalAspect(main)}
                  sizes={
                    small
                      ? "320px"
                      : rest.length
                        ? "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                        : "(min-width: 1024px) 55vw, 100vw"
                  }
                  className="[&>div]:rounded-[1.25rem] [&_figcaption]:px-2 [&_figcaption]:pb-1"
                />
              </div>
              {rest.map((photo) => (
                <div key={photo.src} className={frame}>
                  <Photo
                    src={photo.src}
                    alt={photo.alt}
                    caption={photo.caption}
                    aspect={naturalAspect(photo)}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className="[&>div]:rounded-[1.25rem] [&_figcaption]:px-2 [&_figcaption]:pb-1"
                  />
                </div>
              ))}
            </div>
          </div>
        </Section>
      );
    }

    case "pair":
      return (
        <Section id={section.id}>
          <div className="max-w-2xl">
            <h2 className={h2}>{section.title}</h2>
            {section.text && <p className="mt-4 text-lg text-text-muted">{section.text}</p>}
          </div>
          <div className="mt-8 grid items-end gap-5 sm:grid-cols-[2fr_3fr]">
            {[section.left, section.right].map((photo) => (
              <div key={photo.src} className={`${frame} bg-bg-muted! ring-0!`}>
                <Photo
                  src={photo.src}
                  alt={photo.alt}
                  caption={photo.caption}
                  aspect={naturalAspect(photo)}
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="[&>div]:rounded-[1.25rem] [&_figcaption]:px-2 [&_figcaption]:pb-1"
                />
              </div>
            ))}
          </div>
        </Section>
      );

    case "text":
      return (
        <Section id={section.id} className="scroll-mt-[var(--header-offset)]">
          <div className="max-w-3xl">
            <h2 className={h2}>{section.title}</h2>
            {section.paragraphs.map((p) => (
              <p key={p} className="mt-4 text-lg text-text-muted">
                {p}
              </p>
            ))}
            {section.link && (
              <TextLink href={section.link.href} className="mt-3 text-primary">
                {section.link.label}
              </TextLink>
            )}
          </div>
        </Section>
      );

    case "note":
      return (
        <Section id={section.id} className="py-6! sm:py-8!">
          <div className="flex flex-col gap-4 rounded-3xl bg-bg-warm p-6 ring-1 ring-accent/40 sm:flex-row sm:items-start sm:p-8">
            <IconTile icon={InfoIcon} />
            <div className="max-w-3xl">
              <p className="text-xl font-semibold">{section.text}</p>
              {section.link && (
                <TextLink href={section.link.href} className="text-lg text-primary">
                  {section.link.label}
                </TextLink>
              )}
            </div>
          </div>
        </Section>
      );

    case "media": {
      const photos = section.photos ?? [];
      const clips = section.videos ?? [];
      return (
        <Section id={section.id} className={section.title ? "" : "pt-0! sm:pt-0!"}>
          {section.title && <h2 className={h2}>{section.title}</h2>}
          <div className={`-mb-5 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid ${section.title ? "mt-8" : ""}`}>
            {photos.map((photo) => (
              <div key={photo.src} className={`${frame} ${photo.ratio === "9/16" ? "mx-auto w-full max-w-xs sm:max-w-none" : ""}`}>
                <Photo
                  src={photo.src}
                  alt={photo.alt}
                  caption={photo.caption}
                  aspect={naturalAspect(photo)}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="[&>div]:rounded-[1.25rem] [&_figcaption]:px-2 [&_figcaption]:pb-1"
                />
              </div>
            ))}
            {clips.map((clip) => (
              <div key={clip.src} className={`${frame} ${framedVideo}`}>
                <PortfolioVideo src={clip.src} poster={clip.poster} caption={clip.caption} label={clip.label} />
              </div>
            ))}
          </div>
        </Section>
      );
    }
  }
}
