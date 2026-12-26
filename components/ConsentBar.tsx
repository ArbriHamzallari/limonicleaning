"use client";

import Link from "next/link";
import { useId } from "react";
import { Button } from "@/components/Button";

/**
 * Asks before anything is measured, with two equal answers. It is not a dialog: the page stays
 * usable, and the free-list pop-up waits while it is on screen (`consentBarSelector`).
 *
 * Nothing renders it yet. The answer has nothing to switch until Google Analytics and the Meta
 * Pixel wait for it, which is Task 7 of the premium funnel (prompts/09-premium-funnel.md).
 */
export function ConsentBar({ onAccept, onReject }: { onAccept: () => void; onReject: () => void }) {
  const title = useId();
  return (
    <section
      data-consent-bar=""
      aria-labelledby={title}
      className="on-dark fixed inset-x-0 bottom-0 z-50 border-t border-line bg-ink px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-paper print:hidden"
    >
      <div className="mx-auto grid max-w-[1200px] gap-4 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10">
        <p id={title} className="text-lg leading-snug">
          A na lejoni të masim vizitat dhe reklamat me Google dhe Meta? Faqja punon njësoj edhe nëse refuzoni.{" "}
          <Link href="/privatesia" className="underline underline-offset-4">
            Privatësia
          </Link>
        </p>
        <div className="grid grid-cols-2 gap-3 lg:w-[320px]">
          <Button type="button" variant="outline" onClick={onAccept}>
            Pranoj
          </Button>
          <Button type="button" variant="outline" onClick={onReject}>
            Refuzoj
          </Button>
        </div>
      </div>
    </section>
  );
}
