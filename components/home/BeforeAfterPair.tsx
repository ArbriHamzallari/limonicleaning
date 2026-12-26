import Image from "next/image";
import type { ProofPair } from "@/lib/proof";

const label = "absolute bottom-0 left-0 bg-ink px-4 py-2 text-base font-semibold text-paper";

/** Two photos of the same spot side by side, "Para" and "Pas" written on the pictures. */
export function BeforeAfterPair({
  pair,
  large = false,
  className = "",
}: {
  pair: ProofPair;
  large?: boolean;
  className?: string;
}) {
  const height = large ? "h-[clamp(250px,47vw,700px)]" : "h-[clamp(240px,21vw,300px)]";
  const sizes = large ? "(min-width: 1240px) 620px, 50vw" : "(min-width: 1100px) 264px, (min-width: 768px) 25vw, 50vw";
  return (
    <figure className={className}>
      <div className="grid grid-cols-2 gap-1">
        {[
          { photo: pair.before, text: "Para" },
          { photo: pair.after, text: "Pas" },
        ].map(({ photo, text }) => (
          <div key={text} className={`relative overflow-hidden ${height}`}>
            <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover" />
            <span className={label}>{text}</span>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 font-semibold">{pair.title}</figcaption>
    </figure>
  );
}
