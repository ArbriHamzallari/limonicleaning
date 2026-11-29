import { DarkBand } from "./DarkBand";
import { Eyebrow } from "./Eyebrow";
import { CheckIcon, MinusIcon } from "./icons";
import { assessmentBenefit } from "@/lib/assessment";
import type { PracticalInfo as PracticalInfoData } from "@/lib/services";

function List({ items, excluded = false }: { items: string[]; excluded?: boolean }) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-lg">
          {excluded ? (
            <MinusIcon className="mt-1 h-5 w-5 shrink-0 text-text-on-dark-muted" />
          ) : (
            <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-accent" />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// "Para se të kërkoni ofertë": who it's for, what's not included, how it's priced and how to
// prepare. Same four headings on every service page, page-specific content (lib/services.ts).
// Rendered as the page's dark band, with the skyline along its bottom edge.
export function PracticalInfo({ info, id = "para-ofertes" }: { info: PracticalInfoData; id?: string }) {
  const blocks = [
    info.audience?.length ? { title: "Për kë është", body: <List items={info.audience} /> } : null,
    info.excluded?.length
      ? {
          title: "Çfarë nuk përfshihet",
          body: (
            <>
              <span className="sr-only">Këto nuk përfshihen:</span>
              <List items={info.excluded} excluded />
            </>
          ),
        }
      : null,
    {
      title: "Si caktohet çmimi",
      body: (
        <>
          <p className="mt-4 text-lg text-text-on-dark-muted">{info.pricing}</p>
          <p className="mt-3 text-lg font-semibold text-white">{assessmentBenefit}</p>
        </>
      ),
    },
    info.preparation?.length ? { title: "Para pastrimit", body: <List items={info.preparation} /> } : null,
  ].filter((b): b is { title: string; body: React.JSX.Element } => !!b);

  return (
    <DarkBand id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[var(--header-offset)]">
      <div className="text-center">
        <Eyebrow onDark>Para ofertës</Eyebrow>
        <h2 id={`${id}-title`} className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-[2.5rem]">
          Para se të kërkoni ofertë
        </h2>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {blocks.map((block) => (
          <div key={block.title} className="rounded-2xl border border-primary-mid bg-primary p-6 sm:p-7">
            <h3 className="text-xl font-bold text-white">{block.title}</h3>
            {block.body}
          </div>
        ))}
      </div>
    </DarkBand>
  );
}
