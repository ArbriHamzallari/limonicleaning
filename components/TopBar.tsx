import type { Ref } from "react";

/** Yellow bar above the header. It opens the email pop-up at any time (components/ListPopup.tsx). */
export function TopBar({ onOpen, ref }: { onOpen: () => void; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className="flex min-h-12 w-full items-center justify-center bg-lemon px-5 py-2 text-center text-base leading-[1.3] font-medium text-ink focus-visible:-outline-offset-4 print:hidden"
    >
      Lista falas: vendet që zakonisht harrohen kur pastroni shtëpinë
    </button>
  );
}
