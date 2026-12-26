"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { currentAttribution } from "@/lib/attribution";
import { listConsentText, type ListFormSource } from "@/lib/list/consent";
import { waListMessage } from "@/lib/whatsapp-messages";

/** The email form for the free list, for a black section. The box starts empty and is optional. */
export function ListForm({ source }: { source: ListFormSource }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [invalid, setInvalid] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLParagraphElement>(null);
  const id = `lista-${source}`;

  // The button that had focus is gone, so focus moves to the answer.
  useEffect(() => {
    if (state === "sent") done.current?.focus();
  }, [state]);

  function refuse(message: string) {
    setInvalid(message);
    input.current?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (state === "sending") return;
    setInvalid(null);
    setFailed(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return refuse("Shkruani një email të saktë, p.sh. emri@email.com.");
    const tags = currentAttribution();
    setState("sending");
    try {
      const res = await fetch("/api/lista", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          email,
          consent,
          source,
          utmSource: tags.utm_source,
          utmCampaign: tags.utm_campaign,
          utmContent: tags.utm_content,
          website: honeypot,
        }),
      });
      if (res.ok) {
        // The address is saved. Task 7 of the premium funnel fires its events here and nowhere else
        // (`list_signup`, and Meta `CompleteRegistration`), never with the address.
        setState("sent");
        return;
      }
      const data = await res.json().catch(() => ({}));
      setState("idle");
      if (res.status === 400 && data.error) refuse(data.error);
      else setFailed(data.error ?? "Email-i nuk u ruajt. Provoni përsëri ose na shkruani në WhatsApp.");
    } catch {
      setState("idle");
      setFailed("Email-i nuk u dërgua (lidhja u ndërpre). Provoni përsëri ose na shkruani në WhatsApp.");
    }
  }

  if (state === "sent") {
    return (
      <div>
        <p ref={done} tabIndex={-1} className="text-2xl font-semibold">
          Shikoni email-in tuaj.
        </p>
        <p className="mt-3 text-lg">
          Po jua dërgojmë listën. Nëse nuk e gjeni, shikoni edhe te Spam. Nëse jeni çregjistruar më parë, shënoni kutinë e
          pëlqimit dhe kërkojeni përsëri.
        </p>
        <button
          type="button"
          className="mt-2 inline-flex min-h-12 items-center text-lg underline underline-offset-[6px] hover:decoration-lemon"
          onClick={() => setState("idle")}
        >
          Kthehuni te formulari
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      <div>
        <label htmlFor={id} className="font-medium">
          Email-i juaj
        </label>
        <div className="mt-2 flex flex-wrap gap-3">
          <input
            ref={input}
            id={id}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={120}
            placeholder="emri@email.com"
            value={email}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={invalid ? `${id}-gabim` : undefined}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-16 min-w-0 flex-[1_1_260px] border-2 border-paper bg-paper px-5 text-[19px] text-ink placeholder:text-[#6b6b6b] aria-[invalid=true]:border-lemon"
          />
          <Button type="submit" variant="secondary" size="lg" className="min-h-16 grow sm:grow-0" aria-disabled={state === "sending"}>
            {state === "sending" ? "Po dërgohet..." : "Më dërgoni listën"}
          </Button>
        </div>
        {invalid && (
          <p id={`${id}-gabim`} role="alert" className="mt-2 border-l-4 border-lemon pl-3">
            {invalid}
          </p>
        )}
      </div>

      <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2 text-base">
        <input
          type="checkbox"
          name="consent"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="h-6 w-6 shrink-0 accent-lemon"
        />
        {listConsentText}
      </label>

      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Mos e plotësoni</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>

      <div role="alert">
        {failed && (
          <div className="grid gap-4 border-2 border-lemon p-5">
            <p>{failed}</p>
            <WhatsAppButton message={waListMessage} placement={`lista_${source}_gabim`} size="lg" />
          </div>
        )}
      </div>

      <p className="text-base">
        Pa kutinë e shënuar ju vjen vetëm lista.{" "}
        <Link href="/privatesia" className="underline underline-offset-4">
          Privatësia
        </Link>
      </p>
    </form>
  );
}
