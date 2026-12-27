import type { ReactNode } from "react";
import Image from "next/image";
import { SplitHeading } from "./SplitHeading";
import { splitTitle } from "@/lib/split-title";

/** Side padding shared by every full-width section. */
export const gutter = "px-[clamp(20px,4vw,56px)]";

const tones = {
  white: "bg-paper text-ink",
  black: "on-dark bg-ink text-paper",
  lemon: "bg-lemon text-ink",
};

/** One full-width band with its heading. */
export function PageBand({
  tone = "white",
  title,
  titleId,
  id,
  className = "",
  children,
}: {
  tone?: keyof typeof tones;
  title: string;
  titleId: string;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={`${tones[tone]} ${gutter} py-[clamp(72px,8vw,120px)] ${id ? "scroll-mt-20" : ""} ${className}`}
    >
      <div className="mx-auto max-w-[1240px]">
        <SplitHeading as="h2" id={titleId} {...splitTitle(title)} className="max-w-[900px]" />
        {children}
      </div>
    </section>
  );
}

/** A part of a band: heading on the left, content on the right, under one thick line. `wide` goes
 *  below both, at full width. */
export function PageBlock({
  title,
  id,
  wide,
  children,
}: {
  title: string;
  id?: string;
  wide?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div
      id={id}
      className={`grid gap-x-20 gap-y-7 border-t-2 border-current pt-[clamp(28px,3vw,40px)] min-[960px]:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] ${id ? "scroll-mt-24" : ""}`}
    >
      <SplitHeading as="h3" {...splitTitle(title)} className="text-[clamp(34px,3.2vw,46px)]! leading-[1.05]!" />
      {children && <div className="min-w-0">{children}</div>}
      {wide && <div className="min-w-0 min-[960px]:col-span-2">{wide}</div>}
    </div>
  );
}

/**
 * Opening of a page: words on the left, a photo that runs to the edge on the right. On wide screens
 * it ends with the first screen: 132px are the yellow bar (48) and the header (84).
 */
export function PhotoHero({
  breadcrumbs,
  title,
  photo,
  media,
  children,
}: {
  breadcrumbs?: ReactNode;
  title: string;
  /** Its caption is always shown, so no photo stands for a place it was not taken in. */
  photo?: { src: string; alt: string; caption: string };
  /** Used instead of `photo`, e.g. a before and after. */
  media?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      data-hero
      aria-labelledby="faqja-titulli"
      className="on-dark grid bg-ink text-paper min-[820px]:min-h-[min(760px,calc(100svh-132px))] min-[820px]:grid-cols-2"
    >
      <div className="flex min-w-0 flex-col items-start justify-center gap-6 px-[clamp(20px,4vw,56px)] pt-6 pb-10 min-[820px]:py-14 min-[820px]:pl-[max(clamp(20px,4vw,56px),calc((100vw-1240px)/2))]">
        {breadcrumbs}
        <SplitHeading
          as="h1"
          id="faqja-titulli"
          {...splitTitle(title)}
          className="text-[clamp(42px,4.4vw,68px)]! wrap-break-word"
        />
        {children}
      </div>
      {media ??
        (photo && (
          <figure className="relative h-[clamp(340px,96vw,560px)] min-[820px]:h-auto">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 820px) 50vw, 100vw"
              className="object-cover"
            />
            <figcaption className="absolute bottom-0 left-0 max-w-full bg-ink px-4 py-2.5 text-sm">{photo.caption}</figcaption>
          </figure>
        ))}
    </section>
  );
}
