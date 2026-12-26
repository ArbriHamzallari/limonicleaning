import Image from "next/image";
import { QuoteButton } from "@/components/QuoteButton";
import { SplitHeading } from "@/components/SplitHeading";
import { offerCtaLabel, offerHref } from "@/lib/nav";
import type { ProofPhoto } from "@/lib/proof";

/** The team at work. No names and no team size. */
export function Team({ lead, photos }: { lead: ProofPhoto; photos: ProofPhoto[] }) {
  return (
    <section id="ekipi" aria-labelledby="ekipi-titulli" className="on-dark bg-ink text-paper">
      <div className="grid min-[820px]:grid-cols-2">
        <div className="relative h-[clamp(460px,58vw,840px)]">
          <Image
            src={lead.src}
            alt={lead.alt}
            fill
            sizes="(min-width: 820px) 50vw, 100vw"
            className="object-cover object-[50%_70%]"
          />
        </div>
        <div className="flex flex-col items-start justify-center gap-[26px] px-[clamp(20px,4vw,60px)] py-16">
          <SplitHeading
            as="h2"
            id="ekipi-titulli"
            light="Nga një divan"
            bold="te një vilë e tërë."
            stacked
            className="text-[clamp(40px,4.8vw,70px)]!"
          />
          <p className="max-w-[460px] text-xl text-pretty">
            Ekipi ynë pastron banesa, zyra, hotele dhe vila të sapondërtuara, me pajisje profesionale.
          </p>
          <QuoteButton href={offerHref} placement="home_team" size="xl">
            {offerCtaLabel}
          </QuoteButton>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1 pt-1 min-[720px]:grid-cols-4">
        {photos.map((photo) => (
          <div key={photo.alt} className="relative h-[clamp(240px,33vw,480px)]">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 720px) 25vw, 50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
