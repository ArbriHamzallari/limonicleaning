import { TextLink } from "@/components/TextLink";
import { PageHero, HeroJumpLinks } from "@/components/PageHero";
import { PageBand, PageBlock } from "@/components/PageParts";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { MediaColumns } from "@/components/ServicePage";
import { BeforeAfterPair } from "@/components/home/BeforeAfterPair";
import { Closing } from "@/components/home/Closing";
import { JsonLd, breadcrumbJsonLd, videoJsonLd, pageMetadata } from "@/lib/seo";
import { offerCtaLabel } from "@/lib/nav";
import { beforeAfter } from "@/lib/photos";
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

      <PageBand tone="white" id="para-pas" title="Para dhe pas" titleId="para-pas-titulli">
        <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
          {proofPairs.map((pair) => (
            <BeforeAfterPair key={pair.id} pair={pair} layout="small" />
          ))}
        </div>
      </PageBand>

      <PageBand tone="black" title="Foto dhe video nga punët" titleId="punet-titulli">
        <div className="mt-12 grid gap-[clamp(56px,6vw,96px)]">
          {portfolioProjects.map((project) => {
            const service = pageLink(project.service);
            return (
              <PageBlock
                key={project.id}
                id={project.id}
                title={project.title}
                wide={
                  <div className="grid gap-8">
                    {project.beforeAfter && <BeforeAfterSlider {...beforeAfter} />}
                    {(project.photos.length > 0 || project.videos.length > 0) && (
                      <MediaColumns photos={project.photos} videos={project.videos} />
                    )}
                  </div>
                }
              >
                <p className="max-w-[640px] text-xl text-pretty">{project.text}</p>
                <TextLink href={service.href} className="mt-3">
                  Më shumë për shërbimin: {service.label}
                </TextLink>
              </PageBlock>
            );
          })}
        </div>
      </PageBand>

      <Closing
        text="Ju pëlqen si punojmë? Na tregoni për pronën tuaj dhe ju kontaktojmë së shpejti."
        label={offerCtaLabel}
        placement="puna_jone_closing"
      />
    </>
  );
}
