/** Inner styles for a clip placed inside a white photo frame (service pages, /puna-jone). */
export const framedVideo = "mx-auto w-full max-w-xs sm:max-w-none [&_video]:rounded-[1.25rem] [&_video]:border-0 [&_figcaption]:px-2 [&_figcaption]:pb-1";

interface PortfolioVideoProps {
  src: string;
  poster: string;
  caption: string;
  /** Accessible name: what the clip shows. */
  label?: string;
  className?: string;
}

// Real handheld footage, not a hero loop: native controls, no autoplay, and preload="none" so
// the clip only downloads once someone actually taps play. The poster goes through the image
// optimizer (WebP/AVIF, 640px) instead of shipping the raw JPEG.
export function PortfolioVideo({ src, poster, caption, label, className = "" }: PortfolioVideoProps) {
  const optimizedPoster = `/_next/image?url=${encodeURIComponent(poster)}&w=640&q=75`;
  return (
    <figure className={className}>
      <video
        controls
        preload="none"
        poster={optimizedPoster}
        playsInline
        aria-label={label ?? caption}
        className="aspect-[9/16] w-full rounded-lg border border-border bg-text object-cover"
      >
        <source src={src} type="video/mp4" />
      </video>
      <figcaption className="mt-3 text-sm text-(--fg-muted)">{caption}</figcaption>
    </figure>
  );
}
