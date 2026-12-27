import { QuoteButton } from "@/components/QuoteButton";
import { SplitHeading } from "@/components/SplitHeading";
import { guarantee } from "@/lib/guarantee";
import { offerCtaLabel, offerHrefFor } from "@/lib/nav";
import { PriceCalculator } from "./PriceCalculator";

export function Price() {
  return (
    <section
      id="cmimi"
      aria-labelledby="cmimi-titulli"
      className="bg-lemon px-[clamp(20px,4vw,56px)] py-[clamp(72px,8vw,120px)] text-ink"
    >
      <div className="mx-auto grid max-w-[1240px] items-center gap-x-20 gap-y-14 min-[960px]:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <SplitHeading as="h2" id="cmimi-titulli" light="Çmimin e dini" bold="para se të fillojmë." stacked />
          <p className="max-w-[480px] text-xl text-pretty">
            Në ofertën tuaj shkruhen punët që përfshihen, ato që nuk përfshihen dhe totali. Vendosni ju, pa detyrim.
          </p>
          <QuoteButton
            href={offerHrefFor("me-themel")}
            service="me-themel"
            placement="home_price"
            variant="onLemon"
            size="xl"
          >
            {offerCtaLabel}
          </QuoteButton>
        </div>
        <PriceCalculator />
      </div>
      <div
        id="garancia"
        className="mx-auto mt-[clamp(56px,6vw,88px)] grid max-w-[1240px] items-center gap-x-20 gap-y-5 border-t-2 border-ink pt-[clamp(32px,3.4vw,48px)] min-[960px]:grid-cols-2"
      >
        <SplitHeading
          as="h3"
          light={guarantee.headingLight}
          bold={guarantee.headingBold}
          stacked
          className="text-[clamp(36px,3.6vw,52px)]! leading-[1.02]!"
        />
        <p className="max-w-[520px] text-xl text-pretty">{guarantee.text}</p>
      </div>
    </section>
  );
}
