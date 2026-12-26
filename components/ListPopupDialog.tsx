"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ListForm } from "@/components/ListForm";
import { SplitHeading } from "@/components/SplitHeading";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { trackEvent } from "@/lib/analytics";
import { rememberLater } from "@/lib/popup-memory";
import { waListMessage } from "@/lib/whatsapp-messages";

const titleId = "lista-popup-titulli";

/** The dialog sits outside the body's own safe-area padding, as the phone menu does. */
const sides = "pr-[max(1.25rem,env(safe-area-inset-right))] pl-[max(1.25rem,env(safe-area-inset-left))]";

/**
 * The free-list pop-up: a sheet from the bottom on phones and tablets, a window with a photo on
 * wide screens. A native modal dialog, so the browser keeps focus inside it, closes it on Escape
 * and keeps clicks off the page behind it. That page can still scroll: locking it would remove the
 * scrollbar and move everything sideways. The dialog stays mounted, so a half-typed email survives closing.
 */
export function ListPopupDialog({ open, onClosed }: { open: boolean; onClosed: () => void }) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const [sent, setSent] = useState(false);

  // A link inside, or the Back button, changes the page under it.
  useEffect(() => dialog.current?.close(), [pathname]);

  useEffect(() => {
    if (!open || dialog.current?.open) return;
    dialog.current?.showModal();
    trackEvent("list_offer_view");
    // The heading and not the field, so the phone keyboard stays down.
    document.getElementById(titleId)?.focus();
  }, [open]);

  const close = () => dialog.current?.close();
  // Also after WhatsApp: the site cannot see whether the message was sent, so it only waits.
  const later = () => {
    rememberLater(Date.now());
    close();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClosed}
      // Outside is the backdrop, which belongs to the dialog itself. The press has to start there
      // too, or selecting the typed email and letting go outside would close it.
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget) close();
        // Also when the link leads to the page that is already open behind it.
        if ((event.target as Element).closest('a[href^="/"]')) close();
      }}
      className="on-dark mx-0 mt-auto mb-0 max-h-[60svh] w-full max-w-none flex-col overflow-hidden bg-ink p-0 text-paper open:flex backdrop:bg-ink/50 lg:m-auto lg:max-h-[min(700px,90svh)] lg:max-w-[1060px] print:hidden"
    >
      <button
        type="button"
        aria-label="Mbylleni"
        onClick={close}
        className="absolute top-0 right-[env(safe-area-inset-right)] z-10 flex h-12 w-12 items-center justify-center bg-ink hover:text-lemon focus-visible:-outline-offset-4 lg:right-0 lg:h-14 lg:w-14"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path d="M2 2l16 16M18 2 2 18" />
        </svg>
      </button>

      <div className="min-h-0 scroll-pb-[calc(4rem+env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain lg:grid lg:scroll-pb-0 lg:grid-cols-[600fr_460fr]">
        <div className={`${sides} pt-5 lg:px-14 lg:py-12 ${sent ? "pb-[calc(1rem+env(safe-area-inset-bottom))]" : ""}`}>
          <SplitHeading
            as="h2"
            id={titleId}
            light="Shtëpia duket e pastër."
            bold="Po këto vende?"
            stacked
            focusable
            className="pr-8 text-[31px]! outline-none lg:pr-0 lg:text-[48px]!"
          />
          <p className="mt-2 text-lg leading-snug lg:mt-5 lg:text-xl">
            Merrni falas listën e vendeve që zakonisht harrohen, dhomë pas dhome.
          </p>
          <div className="mt-3 lg:mt-6">
            <ListForm source="popup" onSentChange={setSent} onWhatsApp={later} />
          </div>
          {!sent && (
            // Stays at the edge of the sheet on phones, where the form is taller than the sheet.
            <div className="sticky bottom-0 mt-2 flex flex-wrap items-center justify-between gap-x-6 border-t border-line bg-ink pb-[env(safe-area-inset-bottom)] lg:static lg:border-0 lg:pb-0">
              <WhatsAppButton message={waListMessage} placement="lista_popup" variant="link" size="lg" onClick={later}>
                Ma dërgoni në WhatsApp
              </WhatsAppButton>
              <button
                type="button"
                onClick={later}
                className="inline-flex min-h-12 items-center text-lg underline underline-offset-[6px] hover:decoration-lemon"
              >
                Jo tani
              </button>
            </div>
          )}
        </div>
        <div className="relative hidden lg:block">
          <Image
            src="/images/sifon-para-pastrimit.jpg"
            alt="Sifon dyshemeje në banjë, i zënë me ndotje dhe gëlqere, para pastrimit"
            fill
            sizes="460px"
            className="object-cover"
          />
        </div>
      </div>
    </dialog>
  );
}
