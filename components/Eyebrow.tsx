import type { ReactNode } from "react";
import { LeafIcon } from "./icons";

// Small chip above a section heading: warm background, dark green text, the lemon leaf.
// Sentence case (no uppercase labels), and never yellow text on white.
export function Eyebrow({ children, onDark = false, className = "" }: { children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <p
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-base font-semibold ${
        onDark ? "bg-white/10 text-text-on-dark ring-1 ring-white/15" : "bg-bg-warm text-primary ring-1 ring-accent/40"
      } ${className}`}
    >
      <LeafIcon className={`h-4 w-4 shrink-0 ${onDark ? "text-accent" : "text-primary-light"}`} />
      {children}
    </p>
  );
}
