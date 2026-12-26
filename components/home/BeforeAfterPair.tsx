import Image from "next/image";
import type { ProofPair } from "@/lib/proof";

const label = "absolute bottom-0 left-0 bg-ink px-4 py-2 text-base font-semibold text-paper";

const layouts = {
  small: {
    height: "h-[clamp(240px,21vw,300px)]",
    sizes: "(min-width: 1100px) 264px, (min-width: 768px) 25vw, 50vw",
  },
  large: { height: "h-[clamp(250px,47vw,700px)]", sizes: "(min-width: 1240px) 620px, 50vw" },
  // Fills the photo half of a page opening, without a caption: the page title says what it is.
  hero: {
    height: "h-[clamp(300px,72vw,560px)] min-[820px]:h-full",
    sizes: "(min-width: 820px) 25vw, 50vw",
  },
};

/** Two photos of the same spot side by side, "Para" and "Pas" written on the pictures. */
export function BeforeAfterPair({
  pair,
  layout = "small",
  className = "",
}: {
  pair: ProofPair;
  layout?: keyof typeof layouts;
  className?: string;
}) {
  const { height, sizes } = layouts[layout];
  const hero = layout === "hero";
  return (
    <figure className={className}>
      <div className={`grid grid-cols-2 gap-1 ${hero ? "h-full" : ""}`}>
        {[
          { photo: pair.before, text: "Para" },
          { photo: pair.after, text: "Pas" },
        ].map(({ photo, text }) => (
          <div key={text} className={`relative overflow-hidden ${height}`}>
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={sizes}
              className="object-cover"
              {...(hero ? { loading: "eager" as const, fetchPriority: text === "Para" ? ("high" as const) : ("auto" as const) } : {})}
            />
            <span className={label}>{text}</span>
          </div>
        ))}
      </div>
      {!hero && <figcaption className="mt-3 font-semibold">{pair.title}</figcaption>}
    </figure>
  );
}
