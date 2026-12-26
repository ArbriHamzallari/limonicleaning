import { buttonClasses } from "@/components/Button";
import { formatRating, googleRating, googleRatingText, googleRatingUrl } from "@/lib/google-rating";
import { publishableReviews, type Review } from "@/lib/reviews";
import { ReviewQuote } from "./ReviewQuote";
import { Stars } from "./Stars";

/** The Google rating, one long review and up to three short ones. Renders nothing without reviews. */
export function Reviews({ reviews }: { reviews: Review[] }) {
  const [lead, ...short] = publishableReviews(reviews);
  if (!lead) return null;
  const score = formatRating(googleRating.rating);

  return (
    <section id="vleresime" aria-labelledby="vleresime-titulli" className="bg-paper text-ink">
      <div className="mx-auto grid max-w-[1352px] gap-14 px-[clamp(20px,4vw,56px)] py-[clamp(72px,8vw,120px)]">
        <div className="grid items-center gap-x-20 gap-y-10 min-[820px]:grid-cols-2">
          <div>
            <h2 id="vleresime-titulli">
              <span className="sr-only">{googleRatingText(googleRating)}</span>
              <span aria-hidden="true">
                <span className="block font-serif text-[clamp(120px,15vw,216px)] leading-[0.82] font-light tracking-[-0.04em]">
                  {score}
                </span>{" "}
                <span className="mt-6 block font-semibold">{googleRatingText(googleRating).slice(score.length + 1)}</span>
              </span>
            </h2>
            <div className="mt-4">
              <Stars rating={googleRating.rating} />
            </div>
            <a
              href={googleRatingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: "link", size: "lg", className: "mt-4" })}
            >
              Lexojini të gjitha në Google<span className="sr-only"> (hapet në një skedë të re)</span>
            </a>
          </div>
          <ReviewQuote review={lead} lead />
        </div>
        {short.length > 0 && (
          <div className="grid gap-x-12 gap-y-10 min-[720px]:grid-cols-2 min-[820px]:grid-cols-3">
            {short.map((review, i) => (
              // Two short reviews are enough on a phone; the middle one shows from 820px.
              <ReviewQuote key={review.author} review={review} className={i === 1 ? "max-[820px]:hidden" : ""} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
