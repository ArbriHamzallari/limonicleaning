"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DESKTOP_HERO } from "@/lib/hero-media";
import { motionAllowed } from "@/lib/motion";

const noop = () => () => {};

interface HeroVideoProps {
  phoneSrc: string;
  desktopSrc: string;
  /** Accessible name: what the video shows. */
  label: string;
  className?: string;
}

/**
 * The silent loop behind the hero text, over its poster. The file is chosen and requested only
 * after the window load event, so its bytes never compete with the poster (the LCP element). It
 * plays only while on screen and stays paused once the visitor pauses it. With reduced motion or
 * Save-Data it never loads, and there is no button.
 */
export function HeroVideo({ phoneSrc, desktopSrc, label, className = "" }: HeroVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  // Not allowed on the server and during hydration, so the first render is always the poster.
  const allowed = useSyncExternalStore(noop, motionAllowed, () => false);

  useEffect(() => {
    const video = ref.current;
    if (!video || !allowed) return;

    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return video.pause();
          if (userPaused.current) return;
          if (!video.getAttribute("src")) {
            video.setAttribute("src", window.matchMedia(DESKTOP_HERO).matches ? desktopSrc : phoneSrc);
          }
          // Autoplay can be refused (iOS Low Power Mode): the poster stays, with a play button.
          video.play().catch(() => setPlaying(false));
        },
        { threshold: 0.25 },
      );
      observer.observe(video);
    };
    // The load event may already have fired before hydration.
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      observer?.disconnect();
    };
  }, [allowed, desktopSrc, phoneSrc]);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    userPaused.current = !video.paused;
    if (!video.paused) return video.pause();
    if (!video.getAttribute("src")) {
      video.setAttribute("src", window.matchMedia(DESKTOP_HERO).matches ? desktopSrc : phoneSrc);
    }
    video.play().catch(() => setPlaying(false));
  }

  return (
    <>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={className}
      />
      {allowed && (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Ndaloni videon" : "Luani videon"}
          className="absolute right-1 bottom-4 z-10 flex h-12 w-12 items-center justify-center bg-black/60 text-paper hover:bg-ink min-[820px]:right-4"
        >
          <svg viewBox="0 0 16 18" width="16" height="18" fill="currentColor" aria-hidden>
            <path d={playing ? "M1 0h5v18H1zM10 0h5v18h-5z" : "M1 0l15 9L1 18z"} />
          </svg>
        </button>
      )}
    </>
  );
}
