import { FaqItem } from "@/components/FaqItem";
import { SplitHeading } from "@/components/SplitHeading";
import { homeFaq } from "@/lib/content";

export function Questions() {
  return (
    <section
      aria-labelledby="pyetje-titulli"
      className="bg-paper px-[clamp(20px,4vw,56px)] py-[clamp(72px,8vw,120px)] text-ink"
    >
      <div className="mx-auto grid max-w-[1240px] gap-x-20 gap-y-9 min-[960px]:grid-cols-2">
        <SplitHeading as="h2" id="pyetje-titulli" light="Para se" bold="të na shkruani" stacked />
        <div className="border-t-2 border-ink">
          {homeFaq.map((item, i) => (
            <FaqItem key={item.question} {...item} large defaultOpen={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
