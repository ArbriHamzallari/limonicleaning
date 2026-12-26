import { QuoteButton } from "@/components/QuoteButton";
import { SplitHeading } from "@/components/SplitHeading";
import { offerCtaLongLabel, offerHref } from "@/lib/nav";

export function Closing() {
  return (
    <section
      aria-labelledby="gati-titulli"
      className="bg-lemon px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)] text-ink"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-7">
        <SplitHeading
          as="h2"
          id="gati-titulli"
          light="Jeni gati?"
          bold="Merrni ofertën tuaj."
          stacked
          className="text-[clamp(47px,6.6vw,96px)]!"
        />
        <p className="max-w-[520px] text-xl text-pretty">
          Lërini profesionistët tanë t&apos;i japin shtëpisë suaj pastërtinë që meriton.
        </p>
        <QuoteButton href={offerHref} placement="home_closing" variant="onLemon" size="xl">
          {offerCtaLongLabel}
        </QuoteButton>
      </div>
    </section>
  );
}
