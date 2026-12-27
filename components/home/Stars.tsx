const STAR = "M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z";

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`fill-lemon ${className}`}>
      <path d={STAR} />
    </svg>
  );
}

/** Five stars, the last one filled only as far as the rating goes. The number is always in text. */
export function Stars({ rating }: { rating: number }) {
  return (
    <span aria-hidden="true" className="flex gap-1.5">
      {[0, 1, 2, 3, 4].map((i) => {
        const filled = Math.round(Math.min(1, Math.max(0, rating - i)) * 100);
        return (
          <span key={i} className="relative h-[30px] w-[30px]">
            <svg viewBox="0 0 24 24" className="absolute inset-0 fill-[#D9D9D9]">
              <path d={STAR} />
            </svg>
            <svg
              viewBox="0 0 24 24"
              className="absolute inset-0 fill-lemon"
              style={{ clipPath: `inset(0 ${100 - filled}% 0 0)` }}
            >
              <path d={STAR} />
            </svg>
          </span>
        );
      })}
    </span>
  );
}
