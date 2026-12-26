import Image from "next/image";
import Link from "next/link";
import type { ComponentType } from "react";
import { IconTile } from "./IconTile";

interface FeatureCardProps {
  href: string;
  title: string;
  text?: string;
  /** Real photo from our work. Without one the card is a solid link card with `icon` (never an empty slot). */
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
  // No photo: a solid link card (icon, title, line) instead of a photo-shaped panel, so the
  // grid never shows a frame that reads as a missing image.
  if (!src) {
    return (
      <Link
        href={href}
        className={`group flex h-full flex-col justify-between gap-8 border p-6 transition-colors duration-150 hover:border-ink focus-visible:outline-offset-4 sm:p-7 ${
          tint === "warm" ? "border-accent/30 bg-bg-warm" : "border-border bg-bg-muted"
        }`}
      >
        {icon && <IconTile icon={icon} />}
        <span className="block">
          <span className="block text-xl font-bold tracking-tight text-text group-hover:text-primary">{title}</span>
          {text && <span className="mt-1.5 block text-lg text-text-muted">{text}</span>}
        </span>
      </Link>
    );
  }
  return (
    <Link
      href={href}
      className="group flex h-full flex-col border border-border bg-bg p-3 transition-colors duration-150 hover:border-ink focus-visible:outline-offset-4"
    >
      <div className={`p-3 ${tint === "warm" ? "bg-bg-warm" : "bg-bg-muted"}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-primary-wash">
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes ?? "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"}
            className="object-cover transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.04]"
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-3 pt-4 pb-3">
        <span className="text-xl font-bold tracking-tight text-text group-hover:text-primary">{title}</span>
        {text && <span className="mt-1.5 text-lg text-text-muted">{text}</span>}
      </div>
    </Link>
  );
}
