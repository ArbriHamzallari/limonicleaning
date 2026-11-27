"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Button } from "./Button";
import { WhatsAppButton } from "./WhatsAppButton";
import { PhoneButton } from "./PhoneButton";
import { InstallShortcut } from "./InstallShortcut";
import { trackEvent } from "@/lib/analytics";
import { mainNav, mobileMenuExtraLinks, bookingCtaLabel } from "@/lib/nav";
import { jumpToLeadForm } from "@/lib/jump-to-form";
import { pageKeyForPath } from "@/lib/service-index";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const service = pageKeyForPath(pathname);

  // Full-screen sheet on mobile: lock page scroll behind it and let Escape close it.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const bookingHref = service ? `/kerko-oferte?sherbimi=${service}` : "/kerko-oferte";

  // Every booking button lands on the page's own booking section when there is one.
  function onBook(e: MouseEvent<HTMLAnchorElement>, placement: string) {
    trackEvent("quote_cta_click", { service: service ?? "pergjithshem", placement });
    close();
    if (jumpToLeadForm()) e.preventDefault();
  }

  return (
    <header className="pointer-events-none sticky top-0 z-50 px-3 pt-3 print:hidden sm:px-4">
      <div className="on-dark pointer-events-auto mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 rounded-2xl bg-primary-deep pr-2 pl-4 text-text-on-dark shadow-[0_12px_30px_-18px_rgba(15,53,32,0.7)] sm:gap-4 sm:pl-5 lg:h-[4.5rem] lg:pr-3">
        <Link href="/" onClick={close} className="inline-flex min-h-12 items-center" aria-label="Limoni Cleaning, kryefaqja">
          <Logo onDark />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Kryesore">
          {mainNav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-12 items-center rounded-xl px-3 whitespace-nowrap text-base font-medium transition-colors hover:bg-white/8 hover:text-white xl:px-4 ${
                  active ? "bg-white/10 text-white" : "text-text-on-dark-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <PhoneButton placement="header" variant="link" className="whitespace-nowrap text-text-on-dark! no-underline! hover:text-white! max-xl:hidden!" />
          <PhoneButton placement="header" iconOnly className="rounded-xl! border-white/20! bg-white/10! text-white! hover:bg-white/20! xl:hidden!" />
          <Button href={bookingHref} variant="secondary" className="rounded-xl! whitespace-nowrap" onClick={(e) => onBook(e, "header")}>
            {bookingCtaLabel}
          </Button>
        </div>

        <div className="flex items-center gap-1.5 lg:hidden">
          <PhoneButton placement="header_mobile" iconOnly className="rounded-xl! border-white/20! bg-white/10! text-white! hover:bg-white/20!" />
          <button
            type="button"
            className="inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-xl bg-white/10 px-3 text-base font-semibold text-white"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
              )}
            </svg>
            {open ? "Mbyll" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="pointer-events-auto fixed inset-x-0 top-[var(--header-offset)] bottom-0 z-50 overflow-y-auto bg-bg px-4 pt-4 pb-10 lg:hidden"
        >
          <div className="grid gap-3">
            <WhatsAppButton service={service} placement="mobile_menu" size="lg" className="w-full" />
            <PhoneButton placement="mobile_menu" size="lg" className="w-full">
              Telefononi: 068 900 7252
            </PhoneButton>
          </div>

          <nav aria-label="Kryesore" className="mt-6">
            <ul className="border-t border-border">
              {[...mainNav, ...mobileMenuExtraLinks].map(
                (item) => (
                  <li key={item.href} className="border-b border-border">
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex min-h-14 items-center justify-between text-lg font-medium text-text aria-[current=page]:text-primary"
                    >
                      {item.label}
                      <span aria-hidden className="text-text-muted">
                        ›
                      </span>
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <Button href={bookingHref} variant="secondary" size="lg" className="mt-6 w-full" onClick={(e) => onBook(e, "mobile_menu")}>
            {bookingCtaLabel}
          </Button>

          <InstallShortcut placement="mobile_menu" className="mt-6 border-t border-border pt-4" />
        </div>
      )}
    </header>
  );
}
