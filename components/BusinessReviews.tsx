import { PageBand } from "./PageParts";
import { GoogleRating } from "./home/GoogleRating";
import { ReviewQuote } from "./home/ReviewQuote";
import { publishableReviews, type Review } from "@/lib/reviews";

/** Reviews written by businesses, on /per-biznese. Renders nothing without an approved review. */
export function BusinessReviews({ reviews }: { reviews: Review[] }) {
  const shown = publishableReviews(reviews);
  if (shown.length === 0) return null;
  return (
    <PageBand title="Çfarë thonë klientët tanë" titleId="klientet-titulli">
      <GoogleRating className="mt-6" />
      <div className="mt-9 grid items-start gap-x-20 gap-y-10 min-[960px]:grid-cols-2">
        {shown.map((review) => (
          <ReviewQuote key={review.author} review={review} />
        ))}
      </div>
    </PageBand>
  );
}
