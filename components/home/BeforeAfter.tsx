import { buttonClasses } from "@/components/Button";
import { SplitHeading } from "@/components/SplitHeading";
import type { ProofPair } from "@/lib/proof";
import Link from "next/link";
import { BeforeAfterPair } from "./BeforeAfterPair";

/** The first pair large, the rest in a row. Phones show three pairs; /puna-jone shows them all. */
export function BeforeAfter({ pairs }: { pairs: ProofPair[] }) {
  const [first, ...rest] = pairs;
  return (
    <section
      id="para-pas"
      aria-labelledby="para-pas-titulli"
      className="bg-paper px-[clamp(20px,4vw,56px)] py-[clamp(72px,8vw,120px)] text-ink"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-11">
        <SplitHeading as="h2" id="para-pas-titulli" light="Para dhe pas." bold="Shikojeni vetë." />
        {first && <BeforeAfterPair pair={first} layout="large" className="w-full" />}
        {rest.length > 0 && (
          <div className="grid w-full gap-x-6 gap-y-8 min-[720px]:grid-cols-2 min-[1100px]:grid-cols-3">
            {rest.map((pair, i) => (
              <BeforeAfterPair key={pair.id} pair={pair} className={i > 1 ? "max-[1100px]:hidden" : ""} />
            ))}
          </div>
        )}
        <Link href="/puna-jone" className={buttonClasses({ variant: "link", size: "lg" })}>
          Shikoni të gjitha punët
        </Link>
      </div>
    </section>
  );
}
