import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";
import { Eyebrow } from "./Eyebrow";
import { Skyline } from "./Skyline";

interface PageHeroProps {
  breadcrumbs: { name: string; path: string }[];
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Buttons, in-page links or anything else under the intro. */
  children?: ReactNode;
  /** Right column on large screens (a photo frame, a card). */
  aside?: ReactNode;
  /** Drop the skyline band, for pages whose main content (a form) should start near the top. */
  compact?: boolean;
}

// Hero for the content pages (/sherbime, /puna-jone, /rreth-nesh, /faq, /kontakt, /kerko-oferte):
// the same warm wash and Tirana skyline band as the service pages, sitting under the floating nav.
export function PageHero({ breadcrumbs, eyebrow, title, intro, children, aside, compact = false }: PageHeroProps) {
  return (
    <section className="relative -mt-[var(--header-offset)] overflow-hidden bg-gradient-to-b from-bg-warm via-bg-warm/50 to-bg pt-[var(--header-offset)]">
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <Breadcrumbs items={breadcrumbs} />
        <div className={aside ? "grid items-center gap-10 lg:grid-cols-12 lg:gap-14" : "max-w-3xl"}>
          <div className={aside ? "lg:col-span-7" : ""}>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
              {title}
            </h1>
            {intro && <p className="mt-5 max-w-xl text-xl text-text-muted">{intro}</p>}
            {children}
          </div>
          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
      </div>
      {compact ? <div className="h-8 sm:h-12" /> : <Skyline variant="band" className="mt-10 h-24 w-full sm:mt-12 sm:h-36" />}
    </section>
  );
}

/** In-page jump links under a hero, as pills (each at least 48px tall). */
export function HeroJumpLinks({ label, links }: { label: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={label} className="mt-8 flex flex-wrap gap-2.5">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="inline-flex min-h-12 items-center rounded-full bg-bg px-5 text-lg font-semibold text-text ring-1 ring-border transition-colors hover:bg-primary hover:text-white hover:ring-primary"
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}
