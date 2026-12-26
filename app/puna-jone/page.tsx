import { TextLink } from "@/components/TextLink";
import { Section } from "@/components/Section";
import { PageHero, HeroJumpLinks } from "@/components/PageHero";
import { Eyebrow } from "@/components/Eyebrow";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { PortfolioVideo, framedVideo } from "@/components/PortfolioVideo";
import { BookingSection } from "@/components/booking/BookingSection";
import { Photo } from "@/components/Photo";
import { BeforeAfterPair } from "@/components/home/BeforeAfterPair";
import { JsonLd, breadcrumbJsonLd, videoJsonLd, pageMetadata } from "@/lib/seo";
import { beforeAfter, naturalAspect } from "@/lib/photos";
import { portfolioProjects } from "@/lib/portfolio";
import { proofPairs } from "@/lib/proof";
import { pageLink } from "@/lib/services";

const breadcrumbItems = [
  { name: "Kryefaqja", path: "/" },
  { name: "Puna jonë", path: "/puna-jone" },
];

export const metadata = pageMetadata({
  title: "Puna jonë: foto para dhe pas pastrimit",
  description:
    "Foto dhe video reale nga pastrimet e Limoni Cleaning në Tiranë: apartamente, pas ndërtimit, zyra dhe dhoma për mysafirë. Na lini numrin për ofertë.",
  path: "/puna-jone",
});

/** White frame around real photos and videos, as on the service pages. */
const frame = "bg-bg p-2.5 ring-1 ring-border";

const allVideos = portfolioProjects.flatMap((p) => p.videos);

export default function PunaJonePage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      {allVideos.map((v) => (
        <JsonLd
          key={v.src}
          data={videoJsonLd({
            name: v.name,
            description: v.description,
            thumbnailPath: v.poster,
            contentPath: v.src,
            uploadDate: v.uploadDate,
            durationSeconds: v.durationSeconds,
          })}
        />
      ))}

      <PageHero
        breadcrumbs={breadcrumbItems}
        eyebrow="Puna jonë"
        title="Puna jonë: para dhe pas pastrimit"
        intro="Foto dhe video nga celulari i ekipit, gjatë pastrimeve në Tiranë."
      >
        <HeroJumpLinks
          label="Punët në këtë faqe"
          links={[
            { href: "#para-pas", label: "Para dhe pas" },
            ...portfolioProjects.map((p) => ({ href: `#${p.id}`, label: p.title })),
          ]}
        />
      </PageHero>

      <Section id="para-pas" className="scroll-mt-6">
        <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.5rem]">
          Para dhe pas
        </h2>
        <div className="mt-10 grid gap-x-6 gap-y-8 md:grid-cols-2">
          {proofPairs.map((pair) => (
            <BeforeAfterPair key={pair.id} pair={pair} />
          ))}
        </div>
      </Section>

      {portfolioProjects.map((project, i) => {
        const muted = i % 2 === 0;
        return (
          <Section
            key={project.id}
            id={project.id}
            tone={muted ? "muted" : "default"}
            className="scroll-mt-6"
          >
            <div className="mb-10 max-w-3xl">
              <Eyebrow className={muted ? "bg-bg!" : ""}>{pageLink(project.service).label}</Eyebrow>
              <h2 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.5rem]">
                {project.title}
              </h2>
              <p className="mt-4 text-xl text-text-muted">{project.text}</p>
            </div>

            {project.beforeAfter && (
              <div className={`${frame} mb-8`}>
                <BeforeAfterSlider {...beforeAfter} />
              </div>
            )}

            {(project.photos.length > 0 || project.videos.length > 0) && (
              <div className="-mb-5 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
                {project.photos.map((photo) => (
                  <div key={photo.src} className={frame}>
                    <Photo
                      src={photo.src}
                      alt={photo.alt}
                      caption={photo.caption}
                      aspect={naturalAspect(photo)}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                  </div>
                ))}
                {project.videos.map((v) => (
                  <div key={v.src} className={`${frame} ${framedVideo}`}>
                    <PortfolioVideo src={v.src} poster={v.poster} caption={v.caption} label={v.label} />
                  </div>
                ))}
              </div>
            )}

            <TextLink href={pageLink(project.service).href} className="mt-8 text-primary">
              {`Më shumë për shërbimin: ${pageLink(project.service).label}`}
            </TextLink>
          </Section>
        );
      })}

      <BookingSection intro="Ju pëlqen si punojmë? Zgjidhni shërbimin dhe datën që ju përshtatet, dhe ju kontaktojmë për ta konfirmuar bashkë." />
    </>
  );
}
