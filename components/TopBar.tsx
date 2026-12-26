/**
 * Yellow bar above the header. It opens the email pop-up, so nothing renders it until the pop-up
 * exists (prompts/09-premium-funnel.md, Task 6).
 */
export function TopBar({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-12 w-full items-center justify-center bg-lemon px-5 py-2 text-center text-base leading-[1.3] font-medium text-ink focus-visible:-outline-offset-4 print:hidden"
    >
      Lista falas: vendet që zakonisht harrohen kur pastroni shtëpinë
    </button>
  );
}
