import type { ReactNode } from "react";
import { splitTitle } from "@/lib/split-title";
import { Breadcrumbs } from "./Breadcrumbs";
import { gutter } from "./PageParts";
import { SplitHeading } from "./SplitHeading";

interface PageHeroProps {
  breadcrumbs: { name: string; path: string }[];
  title: string;
  intro?: ReactNode;
  /** Buttons, in-page links or anything else under the intro. */
  children?: ReactNode;
}

/** Hero without a photo, for the content pages. Pages with a photo use PhotoHero (PageParts.tsx). */
export function PageHero({ breadcrumbs, title, intro, children }: PageHeroProps) {
  return (
    <section
      data-hero
      aria-labelledby="faqja-titulli"
      className={`on-dark bg-ink ${gutter} pt-6 pb-[clamp(48px,5vw,80px)] text-paper sm:pt-10`}
    >
      <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-6">
        <Breadcrumbs items={breadcrumbs} />
        <SplitHeading as="h1" id="faqja-titulli" {...splitTitle(title)} className="max-w-[1000px] wrap-break-word" />
        {intro && (
          <p className="max-w-[640px] text-[clamp(18px,1.6vw,22px)] leading-[1.45] text-pretty">{intro}</p>
        )}
        {children}
      </div>
    </section>
  );
}

/** Links to the sections of a long page, under its hero. */
export function HeroJumpLinks({ label, links }: { label: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-x-7 gap-y-1">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="inline-flex min-h-12 items-center text-lg font-semibold underline decoration-1 underline-offset-[6px] hover:decoration-2"
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}
