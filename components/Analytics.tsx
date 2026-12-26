"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { ConsentBar } from "@/components/ConsentBar";
import { applyConsent, documentStartedPrivate, isPrivatePath, measurementConfigured } from "@/lib/analytics";
import { onConsentChange, readConsent, saveConsent } from "@/lib/consent";

// Asks once, then loads Google Analytics and the Meta Pixel only after "Pranoj". Without an id in
// the environment it renders and loads nothing.
// Privacy invariant (see PRIVATE_PREFIXES in lib/analytics.ts): the scripts only start in a document
// whose first page was public, private pages are only entered by a full page load
// (tests/private-navigation.test.ts), and a private page brought back by the Back button is stopped
// and reloaded (tests/analytics.test.ts). So no page view can carry a token.
export function Analytics() {
  const pathname = usePathname();
  // The server cannot know the answer, so the bar appears only once the browser has read it.
  const consent = useSyncExternalStore(onConsentChange, readConsent, () => undefined);
  const active = measurementConfigured && !documentStartedPrivate && !isPrivatePath(pathname);

  useEffect(() => {
    applyConsent(consent, pathname);
  }, [consent, pathname]);

  if (!active || consent !== null) return null;
  return <ConsentBar onAccept={() => saveConsent("po")} onReject={() => saveConsent("jo")} />;
}
