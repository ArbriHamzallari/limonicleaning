"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Button } from "./Button";
import { WhatsAppButton } from "./WhatsAppButton";
import { PhoneButton } from "./PhoneButton";
import { InstallShortcut } from "./InstallShortcut";
import { trackEvent } from "@/lib/analytics";
import { mainNav, mobileMenuExtraLinks, offerCtaLabel, offerHref, offerHrefFor } from "@/lib/nav";
import { isOfferPage } from "@/lib/phone-bar";
import { pageKeyForPath } from "@/lib/service-index";

// The dialog sits outside the body's own safe-area padding, so the open menu adds it back.
const menuSides =
  "pr-[max(clamp(20px,4vw,56px),env(safe-area-inset-right))] pl-[max(clamp(20px,4vw,56px),env(safe-area-inset-left))]";
const bar = "flex items-center justify-between gap-6 px-[clamp(20px,4vw,56px)] py-3 lg:py-[18px]";
const menuButton = "-mr-3 inline-flex h-12 w-12 shrink-0 items-center justify-center lg:hidden";

export function Header() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const service = pageKeyForPath(pathname);

  // The phone menu is a modal dialog: the browser keeps focus inside it, closes it on Escape and
  // returns focus to the menu button. The page behind it must not scroll, and it closes when the
  // window grows to the width where the header shows its own links.
  useEffect(() => {
    if (!open) return;
    const dialog = menu.current;
    dialog?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && dialog?.close();
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = previous;
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  // Browser Back changes the page without a click inside the menu. On /oferta the menu is already
  // gone from the page by then and cannot report that it closed, so the state is reset here too.
  useEffect(() => {
    menu.current?.close();
    return () => setOpen(false);
  }, [pathname]);

  const close = () => menu.current?.close();
  const href = offerHrefFor(service);
  const showsOffer = !isOfferPage(pathname);

  const homeLink = (
    <Link href="/" className="inline-flex min-h-12 items-center" aria-label="Limoni Cleaning, kryefaqja">
      <Logo />
    </Link>
  );

  function onOffer(placement: string) {
    trackEvent("quote_cta_click", { service: service ?? "pergjithshem", placement });
    close();
  }

  // The short offer form is read straight from an ad: only the way home and the phone.
  if (pathname === offerHref) {
    return (
      <header className="on-dark bg-ink text-paper print:hidden">
        <div className={bar}>
          {homeLink}
          <PhoneButton placement="header" variant="link" showIcon={false} className="font-medium! no-underline! hover:underline!">
            Na telefononi
          </PhoneButton>
        </div>
      </header>
    );
  }

  return (
    <header className="on-dark bg-ink text-paper print:hidden">
      <div className={bar}>
        {homeLink}

        <nav className="hidden items-center gap-6 lg:flex xl:gap-9" aria-label="Kryesore">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href.split("#")[0] ? "page" : undefined}
              className="inline-flex min-h-12 items-center text-base font-medium whitespace-nowrap decoration-lemon decoration-[3px] underline-offset-8 hover:underline aria-[current=page]:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex xl:gap-7">
          <PhoneButton
            placement="header"
            variant="link"
            showIcon={false}
            className="font-medium! whitespace-nowrap no-underline! hover:underline! max-xl:hidden!"
          >
            068 900 7252
          </PhoneButton>
          {/* Between 1024 and 1279px the number does not fit beside the links; the icon stays. */}
          <PhoneButton placement="header" variant="link" iconOnly className="xl:hidden!" />
          {showsOffer && (
            <Button href={href} variant="secondary" className="whitespace-nowrap" onClick={() => onOffer("header")}>
              {offerCtaLabel}
            </Button>
          )}
        </div>

        <button
          type="button"
          className={menuButton}
          aria-label="Hapni menynë"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <svg width="26" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path d="M0 4h26M0 14h26" />
          </svg>
        </button>
      </div>

      {open && (
        <dialog
          ref={menu}
          aria-label="Menyja"
          onClose={() => setOpen(false)}
          className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-ink text-paper"
        >
          <div className={`${bar} ${menuSides}`}>
            <Link href="/" onClick={close} className="inline-flex min-h-12 items-center" aria-label="Limoni Cleaning, kryefaqja">
              <Logo />
            </Link>
            <button type="button" className={`${menuButton} lg:inline-flex!`} aria-label="Mbyllni menynë" onClick={close}>
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path d="M4 4l18 18M22 4 4 22" />
              </svg>
            </button>
          </div>

          <div className={`${menuSides} pt-2 pb-[calc(2.5rem+env(safe-area-inset-bottom))]`}>
            <nav aria-label="Kryesore">
              <ul className="border-t border-line">
                {[...mainNav, ...mobileMenuExtraLinks].map((item) => (
                  <li key={item.href} className="border-b border-line">
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={pathname === item.href.split("#")[0] ? "page" : undefined}
                      className="flex min-h-14 items-center text-xl font-medium decoration-lemon decoration-[3px] underline-offset-8 focus-visible:-outline-offset-4 aria-[current=page]:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-8 grid gap-3">
              {showsOffer && (
                <Button href={href} variant="secondary" size="lg" onClick={() => onOffer("mobile_menu")}>
                  {offerCtaLabel}
                </Button>
              )}
              <WhatsAppButton service={service} placement="mobile_menu" size="lg" />
              <PhoneButton placement="mobile_menu" size="lg">
                Telefononi: 068 900 7252
              </PhoneButton>
            </div>

            <InstallShortcut placement="mobile_menu" className="mt-6" />
          </div>
        </dialog>
      )}
    </header>
  );
}
