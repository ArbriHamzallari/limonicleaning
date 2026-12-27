import { formatRating, googleRating, googleRatingText, googleRatingUrl } from "@/lib/google-rating";
import { Star } from "./Stars";

/** One line under a button: star, rating and count, linked to the public listing. */
export function GoogleRating({ className = "" }: { className?: string }) {
  const score = `${formatRating(googleRating.rating)} nga 5`;
  return (
    <a
      href={googleRatingUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-12 items-center gap-2 text-[17px] hover:underline ${className}`}
    >
      <Star className="h-5 w-5 shrink-0" />
      <span>
        <strong className="font-bold">{score}</strong>
        {googleRatingText(googleRating).slice(score.length)}
      </span>
      <span className="sr-only"> (hapet në një skedë të re)</span>
    </a>
  );
}
