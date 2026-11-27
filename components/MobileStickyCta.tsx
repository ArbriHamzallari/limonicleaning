"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { WhatsAppIcon, PhoneIcon } from "./icons";
import { business, whatsappLink } from "@/lib/business";
import { pageKeyForPath } from "@/lib/service-index";
import { waMessageFor } from "@/lib/whatsapp-messages";
import { trackEvent } from "@/lib/analytics";
import { jumpToLeadForm } from "@/lib/jump-to-form";
import { bookingCtaLabel } from "@/lib/nav";

function isTextField(el: EventTarget | null) {
  return el instanceof HTMLElement && el.matches("input, textarea, select, [contenteditable='true']");
}

const side =
  "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-base font-semibold leading-tight text-white hover:bg-white/10";

// Phones only. Three labelled actions: WhatsApp, the booking button in the centre (the most
// prominent), and a call. The booking button jumps to the page's booking section (#rezervo) when
// there is one, otherwise opens /kerko-oferte with the page's service preselected. Hidden while a
// field has focus (on-screen keyboard). On /kerko-oferte the form is the page, so only WhatsApp
// and the call remain. Body padding in the layout keeps it from covering content; the bar steps
// aside while a form ([data-lead-form]) is on screen, and while the homepage hero ([data-hero])
// is, since the hero carries the same buttons.
export function MobileStickyCta() {
  const pathname = usePathname();
  const [typing, setTyping] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setFormVisible(visible.size > 0);
    });
    const observeAll = () =>
      document.querySelectorAll("[data-lead-form], [data-hero]").forEach((el) => observer.observe(el));
    observeAll();
    // The form swaps for its success message after sending; watch for new form nodes.
    const mutations = new MutationObserver(observeAll);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      setFormVisible(false);
    };
  }, [pathname]);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => setTyping(isTextField(e.target));
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  // Private pages (owner panel, status links, job sheets) don't get the marketing bar.
  if (typing || formVisible || /^\/(admin|kerkesa|flete-pune)(\/|$)/.test(pathname)) return null;

  const service = pageKeyForPath(pathname);
  const onQuotePage = pathname === "/kerko-oferte";
  const quoteHref = service ? `/kerko-oferte?sherbimi=${service}` : "/kerko-oferte";

  // Jumps to the page's booking section when it has one; otherwise opens the request flow with
  // the page's service preselected.
  function onQuote(e: MouseEvent<HTMLAnchorElement>) {
    trackEvent("quote_cta_click", { service: service ?? "pergjithshem", placement: "mobile_bar" });
    if (jumpToLeadForm()) e.preventDefault();
  }

  return (
    <nav
      aria-label="Veprime të shpejta"
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden print:hidden"
      style={{
        paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
        paddingLeft: "max(0.5rem, env(safe-area-inset-left))",
        paddingRight: "max(0.5rem, env(safe-area-inset-right))",
      }}
    >
      <div
        className={`on-dark grid gap-1.5 rounded-2xl bg-primary-deep p-1.5 shadow-[0_-8px_30px_-12px_rgba(15,53,32,0.55)] ${
          onQuotePage ? "grid-cols-2" : "grid-cols-[1fr_1.35fr_1fr]"
        }`}
      >
        <a
          href={whatsappLink(waMessageFor(service))}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", { service: service ?? "pergjithshem", placement: "mobile_bar" })}
          className={side}
        >
          <WhatsAppIcon className="h-6 w-6 text-accent" />
          WhatsApp
        </a>
        {!onQuotePage && (
          <a
            href={quoteHref}
            onClick={onQuote}
            className="flex min-h-14 items-center justify-center rounded-xl bg-accent px-3 text-center text-lg font-bold leading-tight text-text hover:bg-accent-hover"
          >
            {bookingCtaLabel}
          </a>
        )}
        <a
          href={`tel:${business.phoneE164}`}
          onClick={() => trackEvent("phone_click", { placement: "mobile_bar" })}
          className={side}
        >
          <PhoneIcon className="h-6 w-6 text-accent" />
          Telefono
        </a>
      </div>
    </nav>
  );
}
