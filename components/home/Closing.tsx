import { QuoteButton } from "@/components/QuoteButton";
import { SplitHeading } from "@/components/SplitHeading";
import { offerCtaLongLabel, offerHref, offerHrefFor } from "@/lib/nav";
import type { PageKey } from "@/lib/service-index";

/** The last section of a page: one line and one button. The defaults are the homepage's. */
export function Closing({
  light = "Jeni gati?",
  bold = "Merrni ofertën tuaj.",
  text = "Lërini profesionistët tanë t'i japin shtëpisë suaj pastërtinë që meriton.",
  label = offerCtaLongLabel,
  service,
  placement = "home_closing",
}: {
  light?: string;
  bold?: string;
  text?: string;
  label?: string;
  service?: PageKey;
  placement?: string;
}) {
  return (
    <section
      aria-labelledby="gati-titulli"
      className="bg-lemon px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)] text-ink"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-7">
        <SplitHeading
          as="h2"
          id="gati-titulli"
          light={light}
          bold={bold}
          stacked
          className="text-[clamp(47px,6.6vw,96px)]!"
        />
        <p className="max-w-[520px] text-xl text-pretty">{text}</p>
        <QuoteButton
          href={service ? offerHrefFor(service) : offerHref}
          service={service}
          placement={placement}
          variant="onLemon"
          size="xl"
        >
          {label}
        </QuoteButton>
      </div>
    </section>
  );
}
