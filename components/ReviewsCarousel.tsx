"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Eyebrow } from "./Eyebrow";
import { demoReviews, formatReviewMonth, publishableReviews, reviews as allReviews, type Review } from "@/lib/reviews";

// Homepage reviews carousel (Arbri, 27 Nov 2026). Real reviews only, from lib/reviews.ts; with
// none it renders nothing, heading included. The visitor moves it (swipe, scroll, the two
// buttons, or the arrow keys on the focused strip): no autoplay, no star ratings, no counts.
// Development only: ?vleresime-demo shows labelled sample cards to check the layout.

function demoEnabled(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  return new URLSearchParams(window.location.search).has("vleresime-demo");
}

const noSubscribe = () => () => {};

export function ReviewsCarousel({ reviews: input = allReviews }: { reviews?: Review[] }) {
  // Every list goes through the same gate (complete fields, approval date), passed in or not.
  const reviews = publishableReviews(input);
  // The server snapshot is false, so the server markup (nothing) and hydration agree.
  const demo = useSyncExternalStore(noSubscribe, demoEnabled, () => false) && reviews.length === 0;
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  // Buttons show only when the strip is wider than its box (1 to 3 cards fit on desktop).
  const [overflows, setOverflows] = useState(true);

  const items = reviews.length > 0 ? reviews : demo ? demoReviews() : [];

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setOverflows(el.scrollWidth > el.clientWidth + 4);
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    // Card and font size changes move the end of the strip without a window resize.
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [items.length, update]);

  if (items.length === 0) return null;

  const step = (direction: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: reduced ? "auto" : "smooth" });
  };

  const button =
    "inline-flex min-h-12 items-center rounded-full border border-border bg-bg px-5 text-base font-semibold text-primary transition-colors hover:border-primary disabled:cursor-default disabled:opacity-40 disabled:hover:border-border";

  return (
    <section aria-labelledby="vleresime-titulli" className="bg-bg py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Vlerësime</Eyebrow>
            <h2 id="vleresime-titulli" className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.75rem]">
              Çfarë thonë klientët
            </h2>
            {demo && (
              <p className="mt-3 rounded-xl bg-bg-warm px-4 py-2 text-base font-semibold text-primary ring-1 ring-accent/40">
                Vetëm në zhvillim: shembuj, jo vlerësime të vërteta.
              </p>
            )}
          </div>
          {overflows && (
            <div className="flex gap-3">
              <button type="button" className={button} onClick={() => step(-1)} disabled={atStart} aria-controls="vleresime-lista">
                I mëparshmi
              </button>
              <button type="button" className={button} onClick={() => step(1)} disabled={atEnd} aria-controls="vleresime-lista">
                Tjetri
              </button>
            </div>
          )}
        </div>

        <ul
          id="vleresime-lista"
          ref={track}
          tabIndex={overflows ? 0 : undefined}
          aria-label="Vlerësimet e klientëve"
          className="-mx-4 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-4 px-4 pb-4 [scrollbar-width:thin] focus-visible:outline-offset-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0"
        >
          {items.map((review, i) => (
            // `relative` keeps the link's absolutely positioned sr-only text inside the strip's
            // scroll box; without it the text escapes the clip and widens the whole page.
            <li
              key={`${review.author}-${review.month}-${i}`}
              className="relative w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
            >
              <figure className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-border bg-bg-muted p-6 sm:p-7">
                <blockquote lang={review.lang} className="text-lg leading-relaxed text-text">
                  <p className="whitespace-pre-line">{review.quote}</p>
                </blockquote>
                <figcaption className="border-t border-border pt-4">
                  <span className="block font-bold text-text">{review.author}</span>
                  <span className="flex min-h-12 flex-wrap items-center text-base text-text-muted">
                    {review.url ? (
                      <a
                        href={review.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center underline decoration-primary/40 underline-offset-4 hover:text-primary"
                      >
                        {review.source}
                        <span className="sr-only"> (hapet në një skedë të re)</span>
                      </a>
                    ) : (
                      review.source
                    )}
                    , {formatReviewMonth(review.month)}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
