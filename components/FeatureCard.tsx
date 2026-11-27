import Image from "next/image";
import Link from "next/link";
import type { ComponentType } from "react";
import { IconTile } from "./IconTile";

interface FeatureCardProps {
  href: string;
  title: string;
  text?: string;
  /** Real photo from our work. Without one the panel shows `icon` instead (never an empty slot). */
  src?: string;
  alt?: string;
  icon?: ComponentType<{ className?: string }>;
  sizes?: string;
  /** Background of the panel behind the photo. */
  tint?: "muted" | "warm";
}

// Service card: a real photo on a tinted panel, then the title and one line. The whole card
// is one link; no arrow glyphs.
export function FeatureCard({ href, src, alt = "", icon, title, text, sizes, tint = "muted" }: FeatureCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-3xl border border-border bg-bg p-3 transition-shadow duration-300 ease-(--ease-out) hover:shadow-[0_18px_40px_-24px_rgba(15,53,32,0.45)] focus-visible:outline-offset-4"
    >
      <div className={`rounded-2xl p-3 ${tint === "warm" ? "bg-bg-warm" : "bg-bg-muted"}`}>
        {src ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-primary-wash">
            <Image
              src={src}
              alt={alt}
              fill
              sizes={sizes ?? "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"}
              className="object-cover transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.04]"
            />
          </div>
        ) : (
          icon && (
            <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-bg-warm-strong">
              <IconTile icon={icon} className="h-20! w-20! [&>svg]:h-10 [&>svg]:w-10" />
            </div>
          )
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pt-4 pb-3">
        <span className="text-xl font-bold tracking-tight text-text group-hover:text-primary">{title}</span>
        {text && <span className="mt-1.5 text-lg text-text-muted">{text}</span>}
      </div>
    </Link>
  );
}
