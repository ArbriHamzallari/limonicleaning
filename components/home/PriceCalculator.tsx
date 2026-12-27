"use client";

import { useId, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  DEEP_CLEAN_EXAMPLE_M2,
  ESTIMATE_MAX_M2,
  ESTIMATE_MIN_M2,
  deepCleanEstimate,
  formatLek,
} from "@/lib/quote";

/** Starting price for deep cleaning of a home. Every number comes from lib/quote.ts. */
export function PriceCalculator() {
  const id = useId();
  const [sizeM2, setSizeM2] = useState(DEEP_CLEAN_EXAMPLE_M2);
  const counted = useRef(false);
  const estimate = deepCleanEstimate({ service: "me-themel", propertyType: "apartament", sizeM2 });
  if (estimate.kind !== "indicative") return null;

  return (
    <div className="bg-paper p-[clamp(24px,3vw,44px)]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-2xl leading-tight font-extrabold">Pastrim me themel</h3>
        <p className="text-base">Llogaritës</p>
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-4 border-t-2 border-ink pt-[18px]">
        <label htmlFor={id}>
          Sipërfaqja e shtëpisë
        </label>
        <span className="text-[26px] leading-none font-semibold whitespace-nowrap">{`${sizeM2} m²`}</span>
      </div>
      <input
        id={id}
        type="range"
        min={ESTIMATE_MIN_M2}
        max={ESTIMATE_MAX_M2}
        step={5}
        value={sizeM2}
        aria-valuetext={`${sizeM2} metra katrorë`}
        onChange={(e) => {
          setSizeM2(Number(e.target.value));
          // Once, and never the size.
          counted.current ||= trackEvent("calculator_use");
        }}
        className="mt-3 block h-12 w-full cursor-pointer accent-ink"
      />

      <div className="mt-3">
        <p>Çmimi fillestar</p>
        <output htmlFor={id} className="mt-1 block">
          <span className="block text-[clamp(44px,5vw,68px)] leading-none font-extrabold tracking-[-0.02em]">
            {formatLek(estimate.totalLek)}
          </span>
          <span className="mt-1 block">{`lekë të reja, nga ${estimate.rateLek} lekë/m²`}</span>
        </output>
        <p className="mt-5 border-t border-line pt-[18px] text-base">
          Për apartamente, shtëpi dhe vila. Totali konfirmohet në ofertën me shkrim. Divanët, dyshekët dhe qilimat kanë
          çmimin e tyre.
        </p>
      </div>
    </div>
  );
}
