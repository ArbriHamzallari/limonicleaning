import type { HTMLAttributes } from "react";
import { Skyline } from "./Skyline";

// Full-bleed deep-green band with the Tirana skyline outline along its bottom edge.
export function DarkBand({ children, className = "", skyline = true, ...props }: HTMLAttributes<HTMLElement> & { skyline?: boolean }) {
  return (
    <section
      className={`on-dark relative overflow-hidden bg-primary-deep text-text-on-dark [--fg-muted:var(--color-text-on-dark-muted)] ${className}`}
      {...props}
    >
      <div className={`relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 ${skyline ? "pb-32 sm:pb-52 lg:pb-60" : ""}`}>{children}</div>
      {skyline && <Skyline variant="silhouette" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full sm:h-auto" />}
    </section>
  );
}
