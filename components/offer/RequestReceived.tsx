import { Button } from "@/components/Button";
import { SplitHeading } from "@/components/SplitHeading";
import { whatsappLink } from "@/lib/business";
import { outsideTiranaNote, type Answers, type ServiceKey } from "@/lib/booking/catalog";
import type { ProposalPrice } from "@/lib/booking/requests";
import { requestLabel, summaryLabel } from "@/lib/offer/questions";
import { formatLek } from "@/lib/quote";
import { waOfferMessage } from "@/lib/whatsapp-messages";

/** What to film, by service: a hotel is not a house and a sofa is not a room. */
const filmed: Partial<Record<ServiceKey, string>> = {
  apartamente: "të shtëpisë",
  "me-themel": "të shtëpisë",
  vila: "të shtëpisë",
  divane: "të pjesëve që do të lahen",
};

const namedZones = ["Tiranë", "Kamëz", "Durrës"];

/**
 * Top of /kerkesa/<token> while a request waits for the owner, for the short and the long form.
 * The price is the one saved with the request, never recomputed.
 */
export function RequestReceived({
  service,
  answers,
  area,
  outsideTirana,
  price,
  hasMedia,
  dateHeld,
}: {
  service: ServiceKey;
  answers: Answers;
  /** "Tiranë, Don Bosko" from the long form, "Tiranë" from /oferta. */
  area: string | null;
  outsideTirana: boolean;
  price: ProposalPrice;
  hasMedia: boolean;
  dateHeld: boolean;
}) {
  const zone = area?.split(",")[0].trim() ?? "";
  const message = waOfferMessage({
    serviceLabel: requestLabel(service, answers),
    areaM2: typeof answers.areaM2 === "number" ? answers.areaM2 : undefined,
    zone: namedZones.includes(zone) ? zone : undefined,
    video: !hasMedia,
  });
  return (
    <section className="on-dark bg-ink px-5 py-7 text-lg leading-[1.45] text-paper min-[820px]:py-14">
      <div className="mx-auto grid max-w-3xl gap-6">
        <SplitHeading as="h1" light="Faleminderit." bold="E morëm kërkesën." stacked className="text-[clamp(40px,5vw,60px)]! leading-[1.02]!" />
        <div className="on-light bg-lemon px-5 py-[22px] text-ink">
          <p>{summaryLabel(service, answers)}</p>
          {price.kind === "indicative" ? (
            <>
              <p className="mt-1 text-[54px] leading-none font-extrabold tracking-tight">{formatLek(price.amountLek)}</p>
              <p className="mt-2">lekë të reja, çmim fillestar. Totali konfirmohet në ofertën me shkrim.</p>
              {outsideTirana && <p className="mt-2">{outsideTiranaNote}</p>}
            </>
          ) : (
            <p className="mt-1 text-[28px] leading-tight font-extrabold tracking-tight">Çmimin e merrni në ofertën me shkrim.</p>
          )}
        </div>
        <div className="grid gap-2">
          <h2 className="text-2xl font-extrabold">{hasMedia ? "Po e shohim kërkesën" : "Një hap që e bën ofertën më të saktë"}</h2>
          <p>
            {hasMedia
              ? "Fotot ose videot që ngarkuat na erdhën. Nëse doni të shtoni diçka, na shkruani në WhatsApp."
              : `Bëni një video të shkurtër ${filmed[service] ?? "të ambientit"} dhe na e dërgoni në WhatsApp. E shohim dhe ju përgatisim ofertën.`}
          </p>
        </div>
        <Button href={whatsappLink(message)} variant="secondary" className="min-h-16 px-6 text-xl">
          {hasMedia ? "Na shkruani në WhatsApp" : "Dërgoni videon në WhatsApp"}
        </Button>
        <p className="text-base">
          Kjo është kërkesë, jo rezervim. {dateHeld ? "Data konfirmohet" : "Data caktohet"} pasi ta pranoni ofertën.
        </p>
      </div>
    </section>
  );
}
