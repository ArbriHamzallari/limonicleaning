import Image from "next/image";
import { buttonClasses } from "@/components/Button";
import { SplitHeading } from "@/components/SplitHeading";

/**
 * The machine's tank after a wash: the shortest proof that extraction works. The link leads to the
 * homepage's services, so other pages leave it out.
 */
export function WaterProof({ moreLink = true }: { moreLink?: boolean }) {
  return (
    <section
      id="puna"
      aria-labelledby="puna-titulli"
      className="on-dark grid bg-ink text-paper min-[820px]:grid-cols-2"
    >
      <div className="relative h-[clamp(380px,56vw,820px)]">
        <Image
          src="/images/uji-i-ndotur-ne-depozite-te-makines.jpg"
          alt="Depozita e makinerisë së larjes me ujin e ndotur që doli gjatë larjes"
          fill
          sizes="(min-width: 820px) 50vw, 100vw"
          className="object-cover object-[50%_22%]"
        />
      </div>
      <div className="flex flex-col items-start justify-center gap-[26px] px-[clamp(20px,6vw,96px)] py-14">
        <SplitHeading
          as="h2"
          id="puna-titulli"
          light="Hyn ujë i pastër."
          bold="Del ky."
          stacked
          className="text-[clamp(48px,6.6vw,96px)]! leading-[0.98]!"
        />
        <p className="max-w-[440px] text-xl text-pretty">
          Kjo është depozita e makinerisë sonë pas larjes. Uji i pastër futet në pëlhurë dhe del bashkë me papastërtinë.
        </p>
        {moreLink && (
          <a href="#sherbimet" className={buttonClasses({ variant: "link", size: "lg" })}>
            Shikoni çfarë lajmë
          </a>
        )}
      </div>
    </section>
  );
}
