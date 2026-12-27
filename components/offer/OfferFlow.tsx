"use client";

import { useEffect, useLayoutEffect, useRef, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from "react";
import Link from "next/link";
import { Button, buttonClasses } from "@/components/Button";
import { SplitHeading } from "@/components/SplitHeading";
import { GoogleRating } from "@/components/home/GoogleRating";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { trackEvent, trackRequest } from "@/lib/analytics";
import { currentAttribution } from "@/lib/attribution";
import { CATALOG_VERSION } from "@/lib/booking/catalog";
import { requestIdFor } from "@/lib/booking/client-id";
import { guarantee } from "@/lib/guarantee";
import { listConsentText } from "@/lib/list/consent";
import { offerCtaLabel } from "@/lib/nav";
import { normalizePhone } from "@/lib/phone";
import { rememberDone } from "@/lib/popup-memory";
import {
  AREA_DEFAULT_M2,
  AREA_MAX_M2,
  AREA_MIN_M2,
  AREA_STEP_M2,
  STEP_COUNT,
  answerTo,
  cleanSavedAnswers,
  firstOpenStep,
  isQualified,
  offerPreset,
  questionsFor,
  toRequest,
  whatOptions,
  type OfferAnswers,
  type What,
} from "@/lib/offer/questions";

const CONTACT_STEP = STEP_COUNT - 1;
const STORAGE_KEY = "limoni.oferta";
/** The second tap of a double tap must not answer the question that has just appeared. */
const TAP_GUARD_MS = 350;

const textLink = "inline-flex min-h-12 items-center text-lg underline underline-offset-[6px] hover:decoration-lemon";
const field =
  "mt-2 block min-h-14 w-full border-2 border-paper bg-paper px-4 text-[19px] font-medium text-ink placeholder:text-[#6b6b6b] aria-[invalid=true]:border-lemon";

// Instagram's in-app browser can block storage. The questions then work the same, only a refresh
// starts them again.
function readSaved(): { answers: OfferAnswers; counted: number } {
  try {
    const raw = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    const counted: unknown = raw?.counted;
    return { answers: cleanSavedAnswers(raw), counted: Number.isInteger(counted) ? (counted as number) : 0 };
  } catch {
    return { answers: {}, counted: 0 };
  }
}

/**
 * Answers to the questions, and the last question measured. The name, phone and email are never
 * stored.
 */
function keepAnswers(answers: OfferAnswers | null, counted = 0) {
  try {
    if (answers) sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...answers, counted }));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked.
  }
}

/** Every step is a history entry, so the browser's Back button goes to the previous question. */
function markStep(how: "push" | "replace", step: number) {
  const state = { ...window.history.state, offerStep: step, offerPrev: how === "push" };
  if (how === "push") window.history.pushState(state, "");
  else window.history.replaceState(state, "");
}

type Moment = { current: number };
const stamp = (moment: Moment) => {
  moment.current = Date.now();
};
const tooSoon = (moment: Moment) => Date.now() - moment.current < TAP_GUARD_MS;

interface Contact {
  name: string;
  phone: string;
  email: string;
}

interface SendError {
  text: string;
  /** Prices changed while the page was open: only a fresh page can send. */
  refresh?: boolean;
}

export function OfferFlow({ children }: { children?: ReactNode }) {
  const [answers, setAnswers] = useState<OfferAnswers>({});
  const [step, setStep] = useState(0);
  const [preset, setPreset] = useState<What>();
  // The last step's fields and request id live here, in memory only: someone who goes back a
  // question after a failed send keeps both, and the retry is not saved as a second request.
  const [contact, setContact] = useState<Contact>({ name: "", phone: "", email: "" });
  const [requestId] = useState(requestIdFor);
  const [sending, setSending] = useState(false);
  // State arrives one render late, so a double tap is stopped by the ref.
  const busy = useRef(false);

  const latest = useRef(answers);
  const started = useRef(false);
  const startedAt = useRef(0);
  const lastMove = useRef(0);
  const shownStep = useRef(0);
  // The last question measured; 0 until the first event. Kept with the answers, so that Back and a
  // refresh do not count a question again, and a "Pranoj" given halfway still counts the start.
  const counted = useRef(0);
  const startCounted = useRef(false);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);

  function show(next: OfferAnswers, to: number) {
    latest.current = next;
    setAnswers(next);
    setStep(to);
  }

  // The page is static, so the saved answers and ?sherbimi= are read here, before the first paint
  // after hydration.
  useLayoutEffect(() => {
    if (started.current) return;
    started.current = true;
    stamp(startedAt);
    const fromPage = offerPreset(new URLSearchParams(window.location.search).get("sherbimi"));
    const { answers: saved, counted: measured } = readSaved();
    counted.current = measured;
    const at: unknown = window.history.state?.offerStep;
    setPreset(fromPage?.what);
    if (typeof at === "number") {
      // A refresh, or Back from another page.
      const to = Math.min(at, firstOpenStep(saved));
      if (to !== at) markStep("replace", to);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows the saved answers; this runs once, before paint
      show(saved, to);
    } else {
      const next: OfferAnswers = { ...saved, businessKind: undefined, ...fromPage };
      const to = fromPage ? 1 : 0;
      markStep("replace", to);
      keepAnswers(next, measured);
      show(next, to);
    }
  }, []);

  useEffect(() => {
    function onPopState(event: PopStateEvent) {
      const at: unknown = event.state?.offerStep;
      if (typeof at !== "number") return;
      // The answers cannot change under a request that is on its way (20 seconds at most).
      if (busy.current) {
        if (at < CONTACT_STEP) window.history.forward();
        return;
      }
      const to = Math.min(at, firstOpenStep(latest.current));
      // Entries left over from answers that were already sent show the question on screen again:
      // skip them, so Back does not seem to do nothing.
      if (to < at && to === shownStep.current) {
        window.history.back();
        return;
      }
      if (to !== at) markStep("replace", to);
      stamp(lastMove);
      setStep(to);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Back from the confirmation page can restore this page as it was left, still "sending".
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setBusy(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Focus follows the question, for keyboards and screen readers. Not on arrival.
  useEffect(() => {
    const before = shownStep.current;
    shownStep.current = step;
    // `lastMove` is 0 until the person moves: a refresh or a preselected service also changes the step.
    if (before === step || !lastMove.current) return;
    heading.current?.querySelector("h1")?.focus({ preventScroll: true });
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: "start" });
  }, [step]);

  function answer(patch: OfferAnswers) {
    if (tooSoon(lastMove)) return;
    stamp(lastMove);
    const next = { ...latest.current, ...patch };
    countAnswer(step + 1);
    keepAnswers(next, counted.current);
    markStep("push", step + 1);
    show(next, step + 1);
  }

  /** The number of the question only, never the answer. */
  function countAnswer(question: number) {
    if (question <= counted.current) return;
    countStart();
    if (trackEvent("offer_step", { step: question })) counted.current = question;
  }

  /** The first event sent, whichever question it is: a service page can answer the first one. */
  function countStart() {
    if (counted.current > 0 || startCounted.current) return;
    startCounted.current = trackEvent("offer_start");
  }

  function setBusy(value: boolean) {
    busy.current = value;
    setSending(value);
  }

  function goBack() {
    if (busy.current || tooSoon(lastMove)) return;
    stamp(lastMove);
    if (window.history.state?.offerPrev) window.history.back();
    else {
      markStep("replace", step - 1);
      setStep(step - 1);
    }
  }

  const question = step < CONTACT_STEP ? questionsFor(answers)[step] : null;
  const chosen = question && answers[question.id];
  const presetLabel = step === 1 && preset && preset === answers.what && whatOptions.find((o) => o.value === preset)?.label;

  return (
    <>
      <div ref={top} className="on-dark min-h-[calc(100svh-72px)] bg-ink text-paper">
        <div
          role="progressbar"
          aria-label="Ecuria"
          aria-valuemin={1}
          aria-valuemax={STEP_COUNT}
          aria-valuenow={step + 1}
          aria-valuetext={`Hapi ${step + 1} nga ${STEP_COUNT}`}
          className="h-1 bg-[#333]"
        >
          <div className="h-full bg-lemon" style={{ width: `${((step + 1) / (STEP_COUNT + 1)) * 100}%` }} />
        </div>

        <div className="mx-auto grid max-w-[660px] gap-6 px-5 py-7 text-lg leading-[1.45] min-[820px]:py-14">
          {presetLabel && (
            <p className="flex flex-wrap items-center gap-x-4">
              <span>Keni zgjedhur: {presetLabel}.</span>
              <button type="button" className={textLink} onClick={goBack}>
                Ndryshoni
              </button>
            </p>
          )}

          <div ref={heading}>
            <SplitHeading
              key={question?.id ?? "contact"}
              as="h1"
              light={question?.light ?? "Ku t'jua"}
              bold={question?.bold ?? "dërgojmë ofertën?"}
              stacked
              focusable
              className="text-[clamp(40px,5vw,60px)]! leading-[1.02]!"
            />
          </div>

          {!question ? (
            <ContactStep
              answers={answers}
              startedAt={startedAt}
              contact={contact}
              setContact={setContact}
              requestId={requestId}
              sending={sending}
              busy={busy}
              setBusy={setBusy}
              onSaved={countStart}
            />
          ) : question.id === "areaM2" ? (
            <AreaStep value={answers.areaM2} onAnswer={(areaM2) => answer({ areaM2 })} />
          ) : (
            <div key={question.id} className="grid gap-2.5">
              {question.options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={chosen === o.value}
                  onClick={() => answer(answerTo(question.id, o.value))}
                  className="min-h-[60px] border-2 border-[#6b6b6b] px-5 py-3 text-left text-[19px] leading-tight font-medium transition-colors duration-150 hover:border-lemon aria-pressed:border-lemon aria-pressed:bg-lemon aria-pressed:text-ink"
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}

          {step === 0 ? (
            <div>
              <p>Pesë pyetje. Ofertën e personalizuar e merrni me shkrim, pa pagesë.</p>
              <GoogleRating />
            </div>
          ) : (
            <div>
              <button type="button" className={textLink} aria-disabled={sending} onClick={goBack}>
                Kthehuni
              </button>
            </div>
          )}
        </div>
      </div>
      {step === 0 && children}
    </>
  );
}

function AreaStep({ value, onAnswer }: { value: OfferAnswers["areaM2"]; onAnswer: (v: number | "nuk-e-di") => void }) {
  const [size, setSize] = useState(typeof value === "number" ? value : AREA_DEFAULT_M2);
  return (
    <div className="grid gap-6">
      <p className="font-serif text-[92px] leading-none font-light tracking-[-0.03em]" aria-hidden="true">
        {size} <span className="text-4xl tracking-normal">m²</span>
      </p>
      <div>
        <label htmlFor="o-area" className="font-medium">
          Sipërfaqja e përafërt
        </label>
        <input
          id="o-area"
          type="range"
          min={AREA_MIN_M2}
          max={AREA_MAX_M2}
          step={AREA_STEP_M2}
          value={size}
          aria-valuetext={`${size} metra katrorë`}
          onChange={(e) => setSize(Number(e.target.value))}
          className="mt-2 block h-12 w-full cursor-pointer accent-lemon"
        />
      </div>
      <Button variant="secondary" size="xl" className="w-full" onClick={() => onAnswer(size)}>
        Vazhdoni
      </Button>
      <button type="button" className={`${textLink} justify-self-start`} onClick={() => onAnswer("nuk-e-di")}>
        Nuk e di
      </button>
    </div>
  );
}

/** The last screen. Exported for its test. */
export function ContactStep({
  answers,
  startedAt,
  contact,
  setContact,
  requestId,
  sending,
  busy,
  setBusy,
  onSaved,
}: {
  answers: OfferAnswers;
  startedAt: Moment;
  contact: Contact;
  setContact: Dispatch<SetStateAction<Contact>>;
  requestId: (content: unknown) => string;
  sending: boolean;
  busy: { readonly current: boolean };
  setBusy: (value: boolean) => void;
  /** The request is saved and not yet measured. */
  onSaved: () => void;
}) {
  const [honeypot, setHoneypot] = useState("");
  const [listConsent, setListConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Contact>>({});
  const [sendError, setSendError] = useState<SendError | null>(null);
  const form = useRef<HTMLFormElement>(null);

  function showErrors(next: Partial<Contact>) {
    setErrors(next);
    const first = (["name", "phone", "email"] as const).find((k) => next[k]);
    if (first) form.current?.querySelector<HTMLInputElement>(`#o-${first}`)?.focus();
    return Boolean(first);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy.current) return;
    setSendError(null);
    const { name, phone, email } = contact;
    const invalid: Partial<Contact> = {};
    if (name.trim().length < 2) invalid.name = "Shkruani emrin me të paktën dy shkronja.";
    if (!normalizePhone(phone)) invalid.phone = "Numri nuk duket i saktë. Kontrolloni numrin dhe provoni përsëri.";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) invalid.email = "Email-i nuk duket i saktë.";
    if (showErrors(invalid)) return;
    if (navigator.onLine === false) {
      setSendError({ text: "Nuk jeni të lidhur me internetin. Kërkesa nuk u dërgua; të dhënat janë ende këtu." });
      return;
    }

    const tags = currentAttribution();
    const content = {
      catalogVersion: CATALOG_VERSION,
      ...toRequest(answers),
      name,
      phone,
      email: email.trim() || undefined,
      channel: "WHATSAPP",
      zone: answers.zone,
    };
    const clientRequestId = requestId(content);
    setBusy(true);
    try {
      const res = await fetch("/api/kerkesa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          ...content,
          clientRequestId,
          pagePath: "/oferta",
          listConsent: listConsent && Boolean(content.email),
          utmSource: tags.utm_source,
          utmCampaign: tags.utm_campaign,
          utmContent: tags.utm_content,
          fbclid: tags.fbclid,
          website: honeypot,
          startedAt: startedAt.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.statusUrl) {
        // The request is saved. Counted here and nowhere else, before leaving, so a refresh of the
        // confirmation page cannot count it again.
        onSaved();
        trackRequest(clientRequestId, { placement: "oferta" }, isQualified(answers));
        keepAnswers(null);
        rememberDone();
        // A full page load, never router.push: see isPrivatePath in lib/analytics.ts.
        // The button stays busy until the page is gone.
        window.location.assign(data.statusUrl);
        return;
      }
      const onFields = showErrors(data.fieldErrors ?? {});
      if (!onFields) {
        setSendError({
          text: data.error ?? "Kërkesa nuk u dërgua. Provoni përsëri ose na shkruani në WhatsApp.",
          refresh: data.code === "prices-updated",
        });
      }
    } catch {
      setSendError({
        text: "Kërkesa nuk u dërgua (lidhja u ndërpre). Provoni përsëri: e njëjta kërkesë nuk regjistrohet dy herë.",
      });
    }
    setBusy(false);
  }

  const input = (key: keyof Contact, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`o-${key}`} className="font-semibold">
        {label}
      </label>
      <input
        id={`o-${key}`}
        name={key}
        className={field}
        value={contact[key]}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `o-${key}-err` : undefined}
        onChange={(e) => setContact((c) => ({ ...c, [key]: e.target.value }))}
        {...props}
      />
      {errors[key] && (
        <p id={`o-${key}-err`} className="mt-2 border-l-4 border-lemon pl-3">
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <form ref={form} noValidate onSubmit={submit} className="grid gap-5">
      {input("name", "Emri", { autoComplete: "name", required: true, maxLength: 80 })}
      {input("phone", "Numri i WhatsApp-it", {
        type: "tel",
        inputMode: "tel",
        autoComplete: "tel",
        required: true,
        maxLength: 30,
        placeholder: "06X XXX XXXX",
      })}
      {input("email", "Email-i, nëse doni", { type: "email", inputMode: "email", autoComplete: "email", maxLength: 120 })}
      {contact.email.trim() && (
        <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2 text-base">
          <input
            type="checkbox"
            name="listConsent"
            checked={listConsent}
            onChange={(e) => setListConsent(e.target.checked)}
            className="h-6 w-6 shrink-0 accent-lemon"
          />
          {listConsentText}
        </label>
      )}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="o-website">Mos e plotësoni</label>
        <input id="o-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>

      <div role="alert">
        {sendError && (
          <div className="grid gap-4 border-2 border-lemon p-5">
            <p>{sendError.text}</p>
            {sendError.refresh && (
              <button
                type="button"
                className={buttonClasses({ variant: "outline", size: "lg" })}
                onClick={() => window.location.reload()}
              >
                Rifreskoni faqen
              </button>
            )}
            <WhatsAppButton placement="oferta_gabim" size="lg" />
          </div>
        )}
      </div>

      <Button type="submit" variant="secondary" size="xl" className="w-full" aria-disabled={sending}>
        {sending ? "Po dërgohet..." : offerCtaLabel}
      </Button>
      <div className="grid gap-2 text-base">
        <p>{guarantee.offerLine}</p>
        <p>
          Kjo është kërkesë, jo rezervim. Numrin e përdorim vetëm për këtë kërkesë.{" "}
          <Link href="/privatesia" target="_blank" className="underline underline-offset-4">
            Privatësia<span className="sr-only"> (hapet në një skedë të re)</span>
          </Link>
        </p>
      </div>
    </form>
  );
}
