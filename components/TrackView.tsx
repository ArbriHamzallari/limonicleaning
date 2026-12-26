"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/analytics";
import { onConsentChange, readConsent } from "@/lib/consent";
import type { PageKey } from "@/lib/service-index";

/**
 * Sends one service_view per visit to a service page (page key only, no personal data). An ad often
 * lands here first, so a "Pranoj" given on this page still counts it.
 */
export function TrackView({ service }: { service: PageKey }) {
  const consent = useSyncExternalStore(onConsentChange, readConsent, () => undefined);
  const sent = useRef<PageKey>(undefined);
  useEffect(() => {
    if (sent.current !== service && trackEvent("service_view", { service })) sent.current = service;
  }, [service, consent]);
  return null;
}
