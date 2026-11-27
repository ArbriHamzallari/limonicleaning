import { useId } from "react";

// Subtle repeating pattern of small lemon dots for dark banners. Decorative, static.
export function LemonDots({ className = "" }: { className?: string }) {
  const id = `lemon-dots-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden focusable="false" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.6" fill="#F5C518" opacity="0.22" />
          <circle cx="18" cy="18" r="1.2" fill="#F3F6F2" opacity="0.1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
