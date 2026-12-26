import type { Review } from "@/lib/reviews";

/** One customer review, word for word, with its line breaks. */
export function ReviewQuote({
  review,
  lead = false,
  className = "",
}: {
  review: Review;
  lead?: boolean;
  className?: string;
}) {
  return (
    <figure className={`${lead ? "" : "border-t border-line pt-6"} ${className}`}>
      <blockquote
        lang={review.lang}
        className={`whitespace-pre-line ${
          lead ? "font-serif text-[clamp(27px,2.7vw,39px)] leading-[1.22] font-normal tracking-[-0.01em]" : ""
        }`}
      >
        {review.quote}
      </blockquote>
      <figcaption className={`font-semibold ${lead ? "mt-6" : "mt-4"}`}>{review.author}</figcaption>
    </figure>
  );
}
