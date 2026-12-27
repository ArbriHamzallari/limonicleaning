import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";
import { BusinessReviews } from "./BusinessReviews";
import { Checklist } from "./Checklist";
import { FaqItem } from "./FaqItem";
import { BeforeAfterPair } from "./home/BeforeAfterPair";
import { Closing } from "./home/Closing";
import { GoogleRating } from "./home/GoogleRating";
import { CheckIcon, MinusIcon } from "./icons";
import { PageBand, PageBlock, PhotoHero } from "./PageParts";
import { Photo } from "./Photo";
import { framedVideo, PortfolioVideo } from "./PortfolioVideo";
import { QuoteButton } from "./QuoteButton";
import { TextLink } from "./TextLink";
import { TrackView } from "./TrackView";
import { WhatsAppButton } from "./WhatsAppButton";
import { assessmentBenefit } from "@/lib/assessment";
import { latestApartmentPhotos, latestApartmentVideos } from "@/lib/latest-project-media";
import { businessCtaLabel, offerCtaLabel, offerHrefFor } from "@/lib/nav";
import { naturalAspect, type PhotoAsset, type VideoAsset } from "@/lib/photos";
import { businessReviews } from "@/lib/reviews";
import { JsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import type { PageKey } from "@/lib/service-index";
import { serviceParts, type IncludedSection, type ProofSection } from "@/lib/service-proof";
import { splitTitle } from "@/lib/split-title";
import { businessPage, getService, pageLink, type ServicePageContent, type ServiceSlug } from "@/lib/services";

const proofTitle = "Nga puna jonë";

export const pageFor = (key: PageKey) => (key === "biznese" ? businessPage : getService(key));

/** The homepage's second action, repeated in every page opening. */
export function HeroWhatsApp({ service, placement }: { service?: PageKey; placement: string }) {
  return (
    <WhatsAppButton
      service={service}
      placement={placement}
      variant="link"
      className="text-[17px]! font-normal! decoration-current! decoration-1! underline-offset-[5px]!"
    >
      Ose na shkruani në WhatsApp
    </WhatsAppButton>
  );
}

export function PlainList({ items, excluded = false }: { items: string[]; excluded?: boolean }) {
  const Icon = excluded ? MinusIcon : CheckIcon;
  return (
    <ul className="border-t border-line">
      {items.map((item) => (
        <li key={item} className="flex gap-3 border-b border-line py-4">
          <Icon className="mt-1 h-5 w-5 shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Included({ section }: { section: IncludedSection }) {
  switch (section.kind) {
    case "checklist":
      return (
        <PageBlock id={section.id} title={section.title}>
          <Checklist items={section.items} />
          {section.note && <p className="mt-6 max-w-[640px]">{section.note}</p>}
        </PageBlock>
      );
    case "steps":
      return (
        <PageBlock id={section.id} title={section.title}>
          {section.intro && <p className="mb-6 max-w-[640px]">{section.intro}</p>}
          <ol className="border-t border-line">
            {section.steps.map((step) => (
              <li key={step.title} className="border-b border-line py-5">
                <h4 className="text-xl font-extrabold">{step.title}</h4>
                <p className="mt-1.5 max-w-[640px]">{step.text}</p>
              </li>
            ))}
          </ol>
        </PageBlock>
      );
    case "text":
      return (
        <PageBlock id={section.id} title={section.title}>
          <div className="max-w-[640px] space-y-4">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.link && <TextLink href={section.link.href}>{section.link.label}</TextLink>}
          </div>
        </PageBlock>
      );
    case "note":
      return (
        <div id={section.id} className="border-t-2 border-current pt-[clamp(28px,3vw,40px)]">
          <p className="max-w-[760px] text-xl text-pretty">{section.text}</p>
          {section.link && <TextLink href={section.link.href}>{section.link.label}</TextLink>}
        </div>
      );
  }
}

/** Photos and clips of any shape, each at its own proportions. */
export function MediaColumns({
  photos = [],
  videos = [],
}: {
  photos?: PhotoAsset[];
  videos?: (Omit<VideoAsset, "label"> & { label?: string })[];
}) {
  const three = photos.length + videos.length > 2;
  return (
    <div
      className={`-mb-8 gap-6 sm:columns-2 ${three ? "lg:columns-3" : ""} [&>*]:mb-8 [&>*]:break-inside-avoid`}
    >
      {photos.map((photo) => (
        <Photo
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          caption={photo.caption}
          aspect={naturalAspect(photo)}
          sizes={photo.lowRes ? "320px" : `${three ? "(min-width: 1024px) 33vw, " : ""}(min-width: 640px) 50vw, 100vw`}
          className={photo.lowRes ? "max-w-xs" : ""}
        />
      ))}
      {videos.map((video) => (
        <PortfolioVideo key={video.src} {...video} className={framedVideo} />
      ))}
    </div>
  );
}

function Proof({ section }: { section: ProofSection }) {
  switch (section.kind) {
    case "photoStory":
      return (
        <PageBlock id={section.id} title={section.title} wide={<MediaColumns photos={section.photos} />}>
          <p className="max-w-[640px]">{section.text}</p>
        </PageBlock>
      );
    case "pair":
      return (
        <PageBlock
          id={section.id}
          title={section.title}
          wide={<MediaColumns photos={[section.left, section.right]} />}
        >
          {section.text && <p className="max-w-[640px]">{section.text}</p>}
        </PageBlock>
      );
    case "media":
      return (
        <PageBlock
          id={section.id}
          title={section.title ?? ""}
          wide={<MediaColumns photos={section.photos} videos={section.videos} />}
        />
      );
  }
}

export const Stack = ({ children }: { children: ReactNode }) => (
  <div className="mt-[clamp(48px,5vw,72px)] space-y-[clamp(48px,5vw,72px)]">{children}</div>
);

export function ServicePage({ slug }: { slug: ServiceSlug }) {
  return <ServicePageView page={getService(slug)} />;
}

/**
 * Every service page and /per-biznese: a photo and one button, what is included, proof, price,
 * questions. The content comes from lib/services.ts, the photos per part from lib/service-proof.ts.
 */
export function ServicePageView({ page }: { page: ServicePageContent }) {
  const { hero, heroPair, included, pairs, proof, extraPhotos } = serviceParts(page);
  const { overview, practical, closer } = page;
  const isBusiness = page.key === "biznese";
  const isPostConstruction = page.key === "pas-ndertimit";
  const ctaLabel = isBusiness ? businessCtaLabel : offerCtaLabel;
  const offer = offerHrefFor(page.key);
  const breadcrumbItems = [
    { name: "Kryefaqja", path: "/" },
    ...(isBusiness ? [] : [{ name: "Shërbimet", path: "/sherbime" }]),
    { name: page.navLabel, path: page.path },
  ];
  const related = page.related.map(pageFor);

  // Media without a heading of its own (or with the band's) goes into one group, not one row each.
  const isLoose = (section: ProofSection) =>
    section.kind === "media" && (!section.title || section.title === proofTitle);
  const titledProof = proof.filter((section) => !isLoose(section));
  const loose = proof.flatMap((section) => (section.kind === "media" && isLoose(section) ? [section] : []));
  const loosePhotos = [...loose.flatMap((section) => section.photos ?? []), ...extraPhotos];
  const looseVideos = [...(page.heroVideo ? [page.heroVideo] : []), ...loose.flatMap((section) => section.videos ?? [])];

  return (
    <>
      <JsonLd data={serviceJsonLd(page.h1, page.intro, page.path)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <TrackView service={page.key} />

      <PhotoHero
        breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
        title={page.h1}
        photo={hero}
        media={heroPair && <BeforeAfterPair pair={heroPair} layout="hero" />}
      >
        <p className="max-w-[560px] text-[clamp(18px,1.5vw,21px)] leading-[1.5] text-pretty">{page.intro}</p>
        <QuoteButton href={offer} service={page.key} placement={`service_${page.key}_hero`} size="xl">
          {page.ctaLabel ?? ctaLabel}
        </QuoteButton>
        <HeroWhatsApp service={page.key} placement={`service_${page.key}_hero`} />
      </PhotoHero>

      <PageBand id="cfare-eshte" title="Çfarë bëjmë" titleId="perfshihet-titulli">
        <p className="mt-6 max-w-[760px] text-xl text-pretty">{overview.what}</p>
        <Stack>
          <PageBlock title={overview.differsTitle}>
            <p className="max-w-[640px]">{overview.differs}</p>
            <div className="mt-3 flex flex-wrap gap-x-8">
              {overview.compare.map(pageLink).map((link) => (
                <TextLink key={link.href} href={link.href}>
                  {link.label}
                </TextLink>
              ))}
            </div>
          </PageBlock>
          {included.map((section, i) => (
            <Included key={section.id ?? `${section.kind}-${i}`} section={section} />
          ))}
          {!!practical?.audience?.length && (
            <PageBlock title="Për kë është">
              <PlainList items={practical.audience} />
            </PageBlock>
          )}
          {!!practical?.excluded?.length && (
            <PageBlock title="Çfarë nuk përfshihet">
              <span className="sr-only">Këto nuk përfshihen:</span>
              <PlainList items={practical.excluded} excluded />
            </PageBlock>
          )}
        </Stack>
      </PageBand>

      <PageBand tone="black" title={proofTitle} titleId="puna-titulli">
        {!isBusiness && <GoogleRating className="mt-6" />}
        <Stack>
          {pairs.map((pair) => (
            <BeforeAfterPair key={pair.id} pair={pair} layout="large" />
          ))}
          {titledProof.map((section, i) => (
            <Proof key={section.id ?? `${section.kind}-${i}`} section={section} />
          ))}
          {(loosePhotos.length > 0 || looseVideos.length > 0) && (
            <MediaColumns photos={loosePhotos} videos={looseVideos} />
          )}
          {isPostConstruction && (latestApartmentPhotos.length > 0 || latestApartmentVideos.length > 0) && (
            <PageBlock
              id="apartament-i-ri-tetor-2026"
              title="Pastrimi i një apartamenti të ri në Tiranë"
              wide={<MediaColumns photos={latestApartmentPhotos} videos={latestApartmentVideos} />}
            >
              <p className="max-w-[640px]">
                Në fotot dhe videot e tetorit shikoni ekipin gjatë pastrimit të pjesëve të larta, pllakave dhe detajeve
                të banjës. Pamjet janë gjatë punës, jo foto të rezultatit final.
              </p>
            </PageBlock>
          )}
        </Stack>
        <TextLink href="/puna-jone" className="mt-10">
          Shikoni të gjitha punët tona
        </TextLink>
      </PageBand>

      {isBusiness && <BusinessReviews reviews={businessReviews()} />}

      <PageBand tone="lemon" title={practical?.priceTitle ?? "Çmimi përcaktohet pas vlerësimit"} titleId="cmimi-titulli">
        <div className="mt-8 grid items-start gap-x-20 gap-y-12 min-[960px]:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            {practical && <p className="max-w-[560px] text-xl text-pretty">{practical.pricing}</p>}
            {/* Without its own closing text, the page says this in the closing section instead. */}
            {closer && <p className="max-w-[560px] text-xl font-extrabold">{assessmentBenefit}</p>}
            <QuoteButton
              href={offer}
              service={page.key}
              placement={`service_${page.key}_price`}
              variant="onLemon"
              size="xl"
            >
              {ctaLabel}
            </QuoteButton>
          </div>
          {!!practical?.preparation?.length && (
            <div className="[--color-line:var(--color-ink)]">
              <h3 className="mb-5 text-2xl font-extrabold">Para pastrimit</h3>
              <PlainList items={practical.preparation} />
            </div>
          )}
        </div>
      </PageBand>

      {page.faq.length >= 3 && (
        <PageBand title="Pyetje për këtë shërbim" titleId="pyetje-titulli">
          <div className="mt-9 border-t-2 border-ink">
            {page.faq.map((item, i) => (
              <FaqItem key={item.question} {...item} large defaultOpen={i === 0} />
            ))}
          </div>
          <TextLink href="/faq" className="mt-6">
            Të gjitha pyetjet
          </TextLink>
          <RelatedPages pages={related} />
        </PageBand>
      )}

      <Closing
        {...(closer ? splitTitle(closer.title) : {})}
        text={closer?.text ?? assessmentBenefit}
        label={ctaLabel}
        service={page.key}
        placement={`service_${page.key}_closing`}
      />
    </>
  );
}

/** Links to neighbouring services, as a plain list. */
export function RelatedPages({ pages }: { pages: ServicePageContent[] }) {
  const links = [
    ...pages.map(({ path, navLabel, summary }) => ({ path, navLabel, summary })),
    { path: "/puna-jone", navLabel: "Puna jonë", summary: "Foto dhe video nga punët tona në Tiranë." },
  ];
  return (
    <div className="mt-[clamp(56px,6vw,88px)]">
      <PageBlock title="Mund t'ju interesojë edhe">
        <ul className="border-t border-line">
          {links.map((link) => (
            <li key={link.path} className="border-b border-line">
              <Link href={link.path} className="group block py-5">
                <span className="text-xl font-extrabold underline-offset-4 group-hover:underline">{link.navLabel}</span>
                <span className="mt-1 block max-w-[640px]">{link.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </PageBlock>
    </div>
  );
}
