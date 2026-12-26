import { getImageProps } from "next/image";
import { QuoteButton } from "@/components/QuoteButton";
import { SplitHeading } from "@/components/SplitHeading";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { offerCtaLongLabel, offerHref } from "@/lib/nav";
import { GoogleRating } from "./GoogleRating";
import { HeroVideo } from "./HeroVideo";
import { DESKTOP_HERO } from "@/lib/hero-media";

interface HeroMedia {
  poster: string;
  video: string;
}

const media =
  "absolute inset-x-0 top-0 h-[640px] w-full object-cover object-[50%_40%] min-[820px]:h-full min-[820px]:object-center";

// The text sits on moving pictures: these keep it at 4.5:1 or better on the brightest frame.
const shade =
  "absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.18)_0%,rgba(0,0,0,0.1)_24%,rgba(0,0,0,0.5)_38%,rgba(0,0,0,0.74)_50%,rgba(0,0,0,0.88)_64%,#000_79%)] min-[820px]:bg-[linear-gradient(180deg,transparent_78%,#000_100%),radial-gradient(56%_72%_at_50%_50%,rgba(0,0,0,0.84)_0%,rgba(0,0,0,0.72)_55%,rgba(0,0,0,0.34)_100%)]";

/** Portrait film on phones, landscape from 820px. The poster is the LCP element. */
export function Hero({ phone, desktop }: { phone: HeroMedia; desktop: HeroMedia }) {
  const common = { alt: "", sizes: "100vw", fill: true } as const;
  const { props: wide } = getImageProps({ ...common, src: desktop.poster });
  // One of the two sources loads, never both, so an eager image does not cost a second request.
  const { props: narrow } = getImageProps({ ...common, src: phone.poster, loading: "eager", fetchPriority: "high" });

  return (
    <section data-hero className="on-dark relative flex min-h-[820px] flex-col overflow-hidden bg-ink text-paper">
      <picture>
        <source media={DESKTOP_HERO} srcSet={wide.srcSet} sizes={wide.sizes} />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- props, alt included, come from next/image */}
        <img {...narrow} style={undefined} className={media} />
      </picture>
      <HeroVideo
        phoneSrc={phone.video}
        desktopSrc={desktop.video}
        label="Ekipi i Limoni Cleaning duke pastruar shtëpi, vila dhe divanë me pajisje profesionale"
        className={media}
      />
      <div className={shade} />
      <div data-hero-text className="relative flex grow flex-col items-start justify-end gap-5 px-5 pt-20 pb-7 min-[820px]:items-center min-[820px]:justify-center min-[820px]:pb-20 min-[820px]:text-center">
        <SplitHeading
          as="h1"
          light="Shtëpia juaj, e pastër"
          bold="si kurrë më parë."
          stacked
          className="max-w-[900px]"
        />
        <p className="max-w-[660px] text-[clamp(18px,1.6vw,22px)] leading-[1.45] text-pretty">
          Ekip profesionist pastrimi në Tiranë. Na tregoni për shtëpinë dhe ju dërgojmë ofertën tuaj të personalizuar, pa
          pagesë.
        </p>
        <QuoteButton href={offerHref} placement="home_hero" size="xl">
          {offerCtaLongLabel}
        </QuoteButton>
        <WhatsAppButton
          placement="home_hero"
          variant="link"
          className="text-[17px]! font-normal! decoration-current! decoration-1! underline-offset-[5px]!"
        >
          Ose na shkruani në WhatsApp
        </WhatsAppButton>
        {/* On phones the padding keeps the line clear of the pause button in the corner. */}
        <GoogleRating className="max-[820px]:pr-8" />
      </div>
    </section>
  );
}
