import Image from "next/image";

/** Lemon and name. The name takes the colour of the section it sits in. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Image src="/logo.png" alt="" width={46} height={62} loading="eager" className="h-9 w-auto shrink-0 sm:h-11" />
      <span className="text-[22px] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap sm:text-[26px]">
        Limoni Cleaning
      </span>
    </span>
  );
}
