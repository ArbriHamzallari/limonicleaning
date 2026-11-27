import type { ComponentType } from "react";

// Square green tile holding one stroke icon in lemon. Used by steps and business cards.
export function IconTile({ icon: Icon, onDark = false, className = "" }: { icon: ComponentType<{ className?: string }>; onDark?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
        onDark ? "bg-accent text-primary-deep" : "bg-primary text-accent"
      } ${className}`}
    >
      <Icon className="h-7 w-7" />
    </span>
  );
}
