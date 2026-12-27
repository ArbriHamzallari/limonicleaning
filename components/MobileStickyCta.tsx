"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "./icons";
import { whatsappLink } from "@/lib/business";
import { pageKeyForPath, type PageKey } from "@/lib/service-index";
import { waMessageFor } from "@/lib/whatsapp-messages";
import { trackEvent } from "@/lib/analytics";
import { offerCtaLabel, offerHrefFor } from "@/lib/nav";
import { opensKeyboard } from "@/lib/opens-keyboard";
import { popupOpenSelector, showsPhoneBar } from "@/lib/phone-bar";
import { consentBarSelector } from "@/lib/popup-rules";

/** The bar's two actions: the offer, with the page's service chosen, and WhatsApp. */
export function PhoneBarActions({ service }: { service?: PageKey }) {
  const page = service ?? "pergjithshem";
  return (
    <div className="grid grid-cols-[1fr_auto] gap-1.5">
      <a
        href={offerHrefFor(service)}
        onClick={() => trackEvent("quote_cta_click", { service: page, placement: "mobile_bar" })}
        className="flex min-h-14 items-center justify-center bg-lemon px-3 text-center text-lg leading-tight font-bold text-balance text-ink hover:bg-paper"
      >
        {offerCtaLabel}
      </a>
      <a
        href={whatsappLink(waMessageFor(service))}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("whatsapp_click", { service: page, placement: "mobile_bar" })}
        className="flex min-h-14 flex-col items-center justify-center gap-0.5 px-3 text-base leading-tight font-semibold text-paper hover:bg-paper hover:text-ink"
      >
        <WhatsAppIcon className="h-6 w-6" />
        WhatsApp
      </a>
    </div>
  );
}

// Phones only. lib/phone-bar.ts decides when it shows; here the page is measured: a field with
// focus (on-screen keyboard), a form ([data-lead-form]) or hero ([data-hero]) in view, and an open
// pop-up or the consent bar, which would lie on top of it. The black border below the footer (globals.css) keeps the bar from covering content.
export function MobileStickyCta() {
  const pathname = usePathname();
  const [typing, setTyping] = useState(false);
  // Covered until measured, so the bar never flashes over a hero before the page is ready.
  const [covered, setCovered] = useState(true);
  const [popupOpen, setPopupOpen] = useState(false);

  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setCovered(visible.size > 0);
    });
    const look = () => {
      const covers = document.querySelectorAll("[data-lead-form], [data-hero]");
      covers.forEach((el) => observer.observe(el));
      if (covers.length === 0) setCovered(false);
      setPopupOpen(document.querySelector(`${popupOpenSelector}, ${consentBarSelector}`) !== null);
    };
    look();
    // Forms swap for their success message after sending, and a pop-up opens at any time.
    const mutations = new MutationObserver(look);
    mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      setCovered(true);
    };
  }, [pathname]);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => setTyping(e.target instanceof HTMLElement && opensKeyboard(e.target));
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  if (!showsPhoneBar(pathname, { typing, covered, popupOpen })) return null;

  return (
    <nav
      aria-label="Veprime të shpejta"
      className="on-dark fixed inset-x-0 bottom-0 z-40 bg-ink pt-1.5 lg:hidden print:hidden"
      style={{
        paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))",
        paddingLeft: "max(0.375rem, env(safe-area-inset-left))",
        paddingRight: "max(0.375rem, env(safe-area-inset-right))",
      }}
    >
      <PhoneBarActions service={pageKeyForPath(pathname)} />
    </nav>
  );
}
