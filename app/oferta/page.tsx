import { GoogleRating } from "@/components/home/GoogleRating";
import { ReviewQuote } from "@/components/home/ReviewQuote";
import { WaterProof } from "@/components/home/WaterProof";
import { OfferFlow } from "@/components/offer/OfferFlow";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { homeReviews } from "@/lib/reviews";

export const metadata = pageMetadata({
  title: "Merrni ofertë të personalizuar për pastrimin",
  description:
    "Përgjigjuni pesë pyetjeve dhe merrni me shkrim ofertën e personalizuar për pastrimin në Tiranë, Kamëz dhe Durrës, pa pagesë. Është kërkesë, jo rezervim.",
  path: "/oferta",
});

/** The three short reviews: this page is read on a phone, straight from an ad. */
const reviews = homeReviews().slice(-3);

export default function OfertaPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Kryefaqja", path: "/" },
          { name: "Ofertë e personalizuar", path: "/oferta" },
        ])}
      />
      <OfferFlow>
        <WaterProof moreLink={false} />
        {reviews.length > 0 && (
          <section aria-labelledby="vleresime-titulli" className="bg-paper text-ink">
            <div className="mx-auto max-w-[1352px] px-[clamp(20px,4vw,56px)] py-[clamp(56px,7vw,96px)]">
              <h2 id="vleresime-titulli" className="sr-only">
                Vlerësime nga klientët
              </h2>
              <GoogleRating />
              <div className="mt-6 grid gap-x-12 gap-y-10 min-[820px]:grid-cols-3">
                {reviews.map((review) => (
                  <ReviewQuote key={review.author} review={review} />
                ))}
              </div>
            </div>
          </section>
        )}
      </OfferFlow>
    </>
  );
}
