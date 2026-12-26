"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/Button";
import { measurementConfigured } from "@/lib/analytics";
import { onConsentChange, readConsent, saveConsent } from "@/lib/consent";

/** Changes the answer given in the consent bar. Renders nothing when there is nothing to measure. */
export function MeasurementChoice() {
  const consent = useSyncExternalStore(onConsentChange, readConsent, () => undefined);
  if (!measurementConfigured || consent === undefined) return null;
  return (
    <div className="mt-3">
      <p>
        Zgjedhjen mund ta ndryshoni këtu në çdo kohë; kur refuzoni pasi keni pranuar, matja ndalet dhe cookies e saj
        në këtë faqe fshihen.
      </p>
      <p role="status" className="mt-5 font-semibold">
        {consent === "po" ? "Tani matja është e lejuar." : consent === "jo" ? "Tani matja nuk lejohet." : "Ende nuk keni zgjedhur."}
      </p>
      <div className="mt-3 grid max-w-[320px] grid-cols-2 gap-3">
        <Button type="button" variant="outline" aria-pressed={consent === "po"} onClick={() => saveConsent("po")}>
          Pranoj
        </Button>
        <Button type="button" variant="outline" aria-pressed={consent === "jo"} onClick={() => saveConsent("jo")}>
          Refuzoj
        </Button>
      </div>
    </div>
  );
}
