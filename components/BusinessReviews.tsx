import { publishableReviews, type Review } from "@/lib/reviews";
import { GoogleRating } from "./home/GoogleRating";
import { ReviewQuote } from "./home/ReviewQuote";
import { Section } from "./Section";

/** Reviews from business clients, for /per-biznese. Renders nothing, heading included, without any. */
export function BusinessReviews({ reviews, headingClass }: { reviews: Review[]; headingClass?: string }) {
  const shown = publishableReviews(reviews);
  if (shown.length === 0) return null;

  return (
    <Section>
      <h2 className={headingClass}>Çfarë thonë klientët tanë</h2>
      <GoogleRating className="mt-4" />
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        {shown.map((review) => (
          <ReviewQuote key={review.author} review={review} />
        ))}
      </div>
    </Section>
  );
}
