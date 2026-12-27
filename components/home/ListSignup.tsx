import { ListForm } from "@/components/ListForm";
import { SplitHeading } from "@/components/SplitHeading";

/** For people who are not ready to ask for an offer: the free list by email. Last on the homepage. */
export function ListSignup() {
  return (
    <section
      aria-labelledby="lista-titulli"
      className="on-dark bg-ink px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)] text-paper"
    >
      <div className="mx-auto grid max-w-[1240px] items-end gap-x-20 gap-y-11 min-[960px]:grid-cols-2">
        <div>
          <SplitHeading as="h2" id="lista-titulli" light="Ende jo?" bold="Merrni listën falas." stacked />
          <p className="mt-6 max-w-[460px] text-xl text-pretty">
            Vendet që zakonisht harrohen, dhomë pas dhome. E dërgojmë me email.
          </p>
        </div>
        <ListForm source="footer" />
      </div>
    </section>
  );
}
