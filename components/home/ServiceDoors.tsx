import Image from "next/image";
import { SplitHeading } from "@/components/SplitHeading";
import { TrackedLink } from "@/components/TrackedLink";
import { offerCtaLabel, offerHrefFor } from "@/lib/nav";
import type { ProofPhoto } from "@/lib/proof";
import { businessPath, type PageKey } from "@/lib/service-index";

/** Three photo links. Homes and sofas open the offer with the service chosen. */
export function ServiceDoors({ homePhoto }: { homePhoto: ProofPhoto }) {
  const doors: {
    title: string;
    text: string;
    service: PageKey;
    photo: ProofPhoto;
    position: string;
  }[] = [
    {
      title: "Shtëpi dhe vila",
      text: "Pastrim me themel ose i rregullt",
      service: "me-themel",
      photo: homePhoto,
      position: "object-center",
    },
    {
      title: "Divanë dhe dyshekë",
      text: "Larje me ekstraktim, në shtëpinë tuaj",
      service: "divane",
      photo: {
        src: "/images/larje-kolltuku-me-ekstraktim.jpg",
        alt: "Punonjëse e Limoni Cleaning duke larë një kolltuk me makineri ekstraktimi",
      },
      position: "object-[50%_80%]",
    },
    {
      title: "Biznese dhe pallate",
      text: "Zyra, hotele, dyqane dhe shkallë, me kontratë",
      service: "biznese",
      photo: {
        src: "/images/ekipi-pastrim-shkallesh-tirane.jpg",
        alt: "Punonjëse e Limoni Cleaning duke pastruar parmakët e shkallëve të një pallati",
      },
      position: "object-[50%_78%]",
    },
  ];

  return (
    <section
      id="sherbimet"
      aria-labelledby="sherbimet-titulli"
      className="on-dark bg-ink pt-[clamp(72px,8vw,120px)] text-paper"
    >
      <div className="mx-auto mb-11 max-w-[1352px] px-[clamp(20px,4vw,56px)]">
        <SplitHeading as="h2" id="sherbimet-titulli" light="Çfarë doni" bold="të pastrojmë?" />
      </div>
      <div className="grid gap-0.5 min-[1020px]:grid-cols-3">
        {doors.map((door) => (
          <TrackedLink
            key={door.title}
            href={door.service === "biznese" ? businessPath : offerHrefFor(door.service)}
            service={door.service}
            placement="home_doors"
            className="group relative flex h-[clamp(320px,44vw,640px)] flex-col items-start justify-end overflow-hidden p-7 focus-visible:-outline-offset-4"
          >
            <Image
              src={door.photo.src}
              alt={door.photo.alt}
              fill
              sizes="(min-width: 1020px) 34vw, 100vw"
              className={`object-cover ${door.position}`}
            />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_5%,rgba(0,0,0,0.6)_46%,rgba(0,0,0,0.92)_88%)] min-[1020px]:bg-[linear-gradient(180deg,transparent_25%,rgba(0,0,0,0.92)_88%)]" />
            <strong className="relative block text-[34px] leading-[1.1] font-extrabold tracking-[-0.02em]">
              {door.title}
            </strong>{" "}
            <span className="relative mt-2 block text-xl">{door.text}</span>{" "}
            <span className="relative mt-[18px] inline-flex min-h-12 items-center bg-lemon px-5 py-2 text-lg font-semibold text-ink group-hover:bg-paper">
              {offerCtaLabel}
            </span>
          </TrackedLink>
        ))}
      </div>
    </section>
  );
}
