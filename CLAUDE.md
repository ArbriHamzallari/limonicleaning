# Limoni Cleaning — Project Brief

Read this file first, every session. It's the source of truth for facts, brand, architecture, and rules. Prompts in `prompts/` are task instructions; this file is what stays true across all of them.

## Premium funnel (Arbri, 25 and 26 Dec 2026)

`prompts/09-premium-funnel.md` replaced the green November look and the booking-first wording. Tasks 0 to 7 are built, and the site was released to production on 27 Dec 2026 (merge `932e315`). Still open in Task 8: one real request and one real list sign-up on the live site, with both alerts checked. This file states the new rules. No button or bar may lead to something that does not exist.

## What this is

Production marketing and **lead-capture** website for **Limoni Cleaning**, a cleaning company in Tirana, Albania. Since prompt 03 the site is lead-first: every page explains what Limoni does, shows real work, and ends in two actions: (A) a short assessment form (service preselected, optional details, name + phone, saved to the database, emailed to the business, optionally sent to the owner's WhatsApp) or (B) a WhatsApp chat with a prefilled, service-specific message. There is no online booking. Since 4 Nov 2026 there is **one** public price: the starting price for deep cleaning of homes (see "Services & pricing").

## Tech stack (decided — don't relitigate these)

- **Next.js 16, App Router, TypeScript.** Static generation for every marketing page.
- **Tailwind CSS v4** for styling. Newsreader for headings and Hanken Grotesk for everything else, self-hosted in `app/fonts/` (see "Brand system").
- **Route Handlers**: the booking-request API `app/api/kerkesa/*` (the public request forms at `/oferta` and `/kerko-oferte`; uploads, availability), the email list `app/api/lista/*` (sign-up, unsubscribe, Resend webhook; `docs/email-list.md`) and `app/api/cron/kerkesa` (daily maintenance). `app/api/lead` has no UI caller since Nov 2026 (kept for history and its tests). `app/api/booking` and `app/api/contact` return 410 (legacy).
- **Booking requests** (Nov 2026, `docs/booking-system.md`): `ServiceRequest` / `Proposal` (immutable versions) / `RequestMedia` (private) / `SlotReservation` (Postgres exclusion constraint against double holds) / `RequestEvent` (audit). Owner panel `/admin` (env-password login), customer status link `/kerkesa/<token>`, team job sheet `/flete-pune/<token>`. Google Calendar mirrors holds/bookings as private blocks; the database stays the source of truth. Live holds are OFF until Arbri gives hours, crews, durations and buffer (`BOOKING_SETTINGS`); until then dates are "preferred, not held". Never claim a hold that doesn't exist, never send customers automatic WhatsApp messages, SMS or calendar invites (the one exception is email: the email a person asked for, and marketing email to people who ticked the box, `docs/email-list.md`), never put personal data or media in calendar events or analytics. Google Analytics and the Meta Pixel load only after "Pranoj" in the consent bar (`lib/consent.ts`, `docs/measurement.md`), their IDs are set in Vercel Production only, and they never run in a document that shows a private path (`isPrivatePath` in `lib/analytics.ts`); public pages never client-navigate into `/kerkesa`, `/flete-pune`, `/cregjistrohu` or `/admin` (`tests/private-navigation.test.ts`).
- **Database**: Postgres via Prisma. `Lead` (quick form) and the booking-request tables are written; the old `bookings` / `contact_messages` tables are kept for history, never dropped.
- **Email notification** via Resend on every new lead (`lib/notify.ts`).
- **WhatsApp Cloud API notification** to the owner on every new lead, implemented in `lib/notify.ts` and active only when the four `WHATSAPP_*` / `OWNER_WHATSAPP` env vars are set. Never claim in the UI that the *customer* receives an automatic WhatsApp confirmation.
- **Deploy target**: Vercel.

## Brand system

- Black `#000000` (`ink`) is primary: header, hero, dark sections, footer, text on white and yellow. White `#FFFFFF` (`paper`): proof, reviews, FAQ. Lemon yellow `#F5C518` (`lemon`): main button, price section, top bar, progress.
- Thin dividers (`line`): `#C9C9C9` on white, `#3A3A3A` on black. Green appears only in the lemon's leaf and the team's shirts.
- Radius 0 and no shadows, everywhere.
- Newsreader (300 to 500, display cut `opsz` 72) for headings, big numbers and the lead review. Hanken Grotesk (400 to 800) for everything else. Prices are Hanken Grotesk 800.
- Headings: `components/SplitHeading.tsx`, first half weight 300, second half weight 500, spacing -0.025em, line height 1. H1 `clamp(47px, 5.9vw, 86px)`, H2 `clamp(42px, 5vw, 72px)`. Pages with a photo hero (`PhotoHero`), the blog, the legal pages and the 404 use a smaller H1, `clamp(42px, 4.4vw, 68px)`, because their titles are longer or their columns narrower. `splitTitle` (`lib/split-title.ts`) splits a plain title into the two halves.
- The older token names in `app/globals.css` (`primary`, `accent`, `bg-muted` and the rest) are aliases of the new values, used only by the internal screens (`/admin`, `/flete-pune`) and the private request page (`/kerkesa`). Don't use them in new code; delete each one with its last caller.
- Logo: single lemon icon (yellow fruit, dark green leaf), asset provided separately
- Tone: clean, premium, warm, minimal, trustworthy, local. Not a generic SaaS look, not cartoonish, not stock-photo-heavy. The lemon is a brand mark, not a dominant visual motif.

## Ground-truth business facts — do not exceed these, never invent more

- Business name: **Limoni Cleaning**
- City: Tirana, Albania. Based in the "Komuna e Parisit" area — no verified street address yet.
- Service area (Arbri, 4 Nov 2026): Tirana and nearby areas, **including Kamza and Durrës**. Outside Tirana, feasibility and any transport cost are confirmed before the offer; never imply identical pricing everywhere.
- Team: five cleaners; the founder, **Arbri**, manages the operation. Customer copy never names Arbri, on pages, in the offer flow or in emails (Arbri, 25 Dec 2026): it says "ne" or "ekipi ynë", and emails are signed "Ekipi i Limoni Cleaning". Internal screens for the owner and the team (`/admin`, `/flete-pune`) may use the name. Never publish team size, capacity, margins or staffing problems.
- Phone / WhatsApp: **+355 68 900 7252** — `https://wa.me/355689007252`
- Domain: **limonicleaning.com** (bought at Hostinger, Sep 2026). Hosted on Vercel; DNS and business email stay at Hostinger. Deployment steps are in `DEPLOY.md`.
- Email: **info@limonicleaning.com** (Hostinger mailbox). Lead notifications are *sent* via Resend from `kerkesa@limonicleaning.com` and delivered to info@. DNS is managed in Vercel (nameservers moved there), so all mail records live in Vercel DNS.
- Google Maps listing: https://maps.app.goo.gl/5eHU2M2ihKJaPWyi6 (`business.googleMapsUrl`).
- Social media (Arbri, 12 Nov 2026): Instagram https://www.instagram.com/limonicleaning.al/ and Facebook https://www.facebook.com/limonicleaning.al/ (`business.instagramUrl`, `business.facebookUrl`, shown via `socialLinks` in the footer and on /kontakt).
- Hours: not defined — do not display specific opening hours until Arbri provides them.
- **Team experience: confirmed real, ~10+ years.** This describes the team's individual/combined backgrounds (staff hand-picked from other cleaning companies), NOT how long Limoni Cleaning itself has existed, Limoni is a new company. Always phrase this as the team's experience ("ekip me mbi 10 vjet përvojë"; always "përvojë", never "eksperiencë"), never as the company's age or years in operation.
- **Properties cleaned: confirmed real, 50+.** Safe to use on-site as "50+ prona të pastruara."
- Reviews / ratings (Arbri, 27 Nov 2026): real Google Maps reviews only, data in `lib/reviews.ts`. No other testimonials. The homepage shows them in a still section (`components/home/Reviews.tsx`): the rating, one long review and up to three short ones; reviews written by businesses are on `/per-biznese` (`components/BusinessReviews.tsx`). The Google rating and count are shown (Arbri, 25 Dec 2026): only from `lib/google-rating.ts`, always "4,8 nga 5 në Google, 21 vlerësime" with a link to `business.googleMapsUrl`, with the date it was checked (a test fails after 45 days), and never in JSON-LD. A review goes in word for word in the original language (never Google's translation), author as first name and initial, source, and an `approved` date, without which it is never shown. No review dates or months on the site (Arbri, 27 Nov 2026); each card is as tall as its own text. A public Google review counts as approved when it links to the listing; any other source (WhatsApp above all) needs the customer's own agreement, and `approved` is that date. The founder's own review is never shown. A quote keeps the customer's own words, punctuation and line breaks: the copy rules (no em dashes, Albanian only) do not apply inside it, and a non-Albanian quote carries `lang`. The section renders nothing while the list is empty.
- **Related business: Prago** (https://www.prago.al/) — Arbri's short-term rental property management company. Two separate companies that work together. Mention Prago only in `/pastrim-airbnb-tirane#pronare`, always as: "Bashkëpunojmë me Prago, kompani që menaxhon prona me qira ditore, për pastrimin e pronave Airbnb." Never "partner zyrtar" and never in the trust row or footer.

## Services & pricing

**One published price (Arbri, 23 Dec 2026; replaces the 250, apartments-only reference of Nov 2026):** deep cleaning (`me-themel`) of an occupied or empty **apartment, house or villa**, **from 300 lekë të reja/m²**, always labelled a starting price ("çmim fillestar; totali konfirmohet në ofertën me shkrim"), example 80 m² × 300 = 24.000 lekë të reja. Logic and the constant live in `lib/quote.ts` only. Rules:
- Never apply the m² rate to offices, hotels, Airbnb, common areas, recurring cleaning (villas included), upholstery or post-construction work. The form only shows a number after a home type (apartament, shtëpi, vilë) is chosen under "Pastrim me themel". Everything else is by quote: the customer sends a video, the m² and the details on WhatsApp.
- Quotes already sent keep the price and inclusions written in them (`ProposalSnapshot`); never recompute them.
- Heavy post-construction work: say it is priced higher and confirmed after assessment. **The founder's heavy-work rate is never published and never committed, not even as a number in docs or comments** (the GitHub repo is public); it lives in the git-ignored `internal/` folder.
- Amounts are written "lekë të reja"; "lekë të vjetra" only to explain the unit in the FAQ.
- **Sofas, mattresses, carpets, shop windows and façades are add-ons with their own quote** (Arbri, 23 Dec 2026), also when booked with a deep clean. Never say they are included. Quantities, sizes, materials and condition are recorded during the assessment and priced on their own line in the written offer.
- Customer incentive: **"Plan pastrimi dhe ofertë me shkrim, pa pagesë."** (`lib/assessment.ts`). It is prepared by hand after the assessment (`docs/assessment-fulfillment-template.md`); never say it is generated on submit. Photos are always optional. **The assessment visit is not promised as free** (5 Nov 2026): a visit is arranged when needed, and any charge is stated and agreed before it (`visitNote` in `lib/assessment.ts`). No discounts, credits, countdowns, scarcity or review rewards.

Services offered (all confirmed by Arbri, including hotels and post-construction on 29 Sep 2026; common areas of residential buildings/complexes and sofa/mattress/upholstery cleaning confirmed 16 Oct 2026): apartamente dhe shtëpi, Airbnb, zyra, vila, pastrim me themel, pastrim pas ndërtimit, hotele, ambiente të përbashkëta (shkallë, holle, hyrje pallatesh/kompleksesh), larje divanesh/dyshekësh/kolltuqesh; and (Arbri, 12 Nov 2026) larje qilimash, xhama (nga brenda dhe nga jashtë) and fasada. Carpets live on the divane page, windows and façades on /per-biznese (façades always after an on-site assessment); no separate pages for them. Media for divane and ambiente exists in `media-source/2026-10/` (see `docs/limoni-asset-audit.md`). Research and redesign plan from 16 Oct 2026: `docs/limoni-competitive-research.md`, `docs/limoni-redesign-strategy.md`. Service data lives in `lib/services.ts`; every service page renders through `components/ServicePage.tsx`.

WhatsApp messages come from one function, `waMessageFor(page?)` in `lib/whatsapp-messages.ts` (one message per service plus `biznese`). `waOfferMessage` builds the message after a request from `/oferta`, and `waListMessage` asks for the free list. Don't add other presets.

`/per-biznese` is not a service slug: its copy is `businessPage` in `lib/services.ts`, rendered by the same template (`ServicePageView`). Pages are keyed by `PageKey` (`ServiceSlug | "biznese"`, `lib/service-index.ts`), which drives the WhatsApp message and the form preset (`formPreset`).

## Site architecture (final — use these exact routes)

```
/                                  Kryefaqja
/sherbime                          Overview of all services
/pastrim-apartamentesh-tirane      Apartamente dhe shtëpi
/pastrim-airbnb-tirane             Airbnb (includes #pronare section)
/pastrim-zyrash-tirane             Zyra
/pastrim-vilash-tirane             Vila
/pastrim-me-themel-tirane          Pastrim me themel (deep clean)
/pastrim-pas-ndertimit-tirane      Pas ndërtimit / rinovimit
/pastrim-hotelesh-tirane           Hotele dhe apart-hotele
/pastrim-ambientesh-te-perbashketa-tirane   Shkallë, holle, hyrje pallatesh (slug "ambiente")
/larje-divanesh-dyshekesh-tirane   Larje divanesh dhe dyshekësh (slug "divane")
/per-biznese                       Business door: zyra, dyqane, hotele, pallate
/puna-jone                         Photos, before/after, videos
/rreth-nesh
/faq
/kontakt
/oferta                            Offer in six short steps, target of the main button
/kerko-oferte                      Long form with date and photos (replaces /rezervo and /cmimet)
/blog, /blog/[slug]                noindex until first post
/privatesia, /kushtet
/cregjistrohu/[token]              Leaves the email list (private, noindex)
```

Permanent redirects (`next.config.ts`): `/rezervo` and `/cmimet` → `/kerko-oferte`; `/pronare-airbnb` → `/pastrim-airbnb-tirane#pronare`.

Phase 2 (not now, don't build yet): `/tirana/[neighborhood]` pages (Blloku, Komuna e Parisit, Don Bosko, etc.), English-language version.

## Confirmed by Arbri on 17 Oct 2026 (for the business-first redesign)

- Staff in the October clips (IMG_3360, IMG_3362) and the owner of the house in IMG_3296 agreed to publication.
- Staff in the 24 October apartment and commercial-kitchen footage (IMG_3440–3443, IMG_3463–3468) agreed to publication (Arbri, 24 Oct 2026).
- Staff in the 26 October to 9 November footage (IMG_3488 to IMG_3654, used in the homepage reel and the photos listed in `docs/media-triage-2026-11.md`) agreed to publication (Arbri, 12 Nov 2026).
- Limoni can commit to regular (weekly/monthly) cleaning for offices and buildings.
- ~~The assessment visit before a quote is free~~: **withdrawn 5 Nov 2026** (treated as unconfirmed). Don't call any visit free anywhere. A visit is arranged when it makes sense (larger jobs, businesses, buildings, villas); any charge is disclosed and agreed first. Only the plan and written offer are free.
- **Service area: all of Tirana and the surrounding areas** (extended 4 Nov 2026: "si Kamza dhe Durrësi"). Keep "bazë në Komunën e Parisit" as the base.
- Upholstery: all types (divane, kënde, kolltuqe, karrige me pëlhurë, dyshekë).
- Main CTA (Arbri, 25 Dec 2026): **"Merrni ofertë të personalizuar"**; in the hero and the closing section the longer **"Merrni ofertë të personalizuar për pastrimin e shtëpisë suaj"**. Always "ofertë", never "plan", in this button, and always "ofertë **të** personalizuar". Business CTA: **"Merrni ofertë për biznesin tuaj"**. Earlier copy decisions: `docs/limoni-copy-final.md`.

## Confirmed by Arbri on 17 Oct 2026 (after the copy review)

- Regular business cleaning is under a **kontratë** (use that word, not "marrëveshje me shkrim").
- Limoni works **every day of the week**, weekends included. Hotels: **extra staff according to demand**.
- Hotels (12 Nov 2026): **housekeeping only**, rooms and their bathrooms between guests. Common areas, reception and kitchen are not included.
- **No laundry, no ironing, no restocking of consumables** (rrobat, çarçafët, produktet e konsumit). Sheets are changed only when clean ones are in the property. Never offer these as extras.
- **Lift cleaning**: only inside offices, villas and apartments; **not** apartment-block lifts. The common-areas page does not list the lift.
- Upholstery process and drying wording, the privacy line on the form, and "mbi 10 vjet përvojë" for team members are all confirmed as written.

## Confirmed by Arbri on 12 Nov 2026 (clarity restructure answers)

- Terminology: **pastrim i rregullt** = maintenance (weekly/monthly); **pastrim gjeneral** = a big one-off clean; **pastrim me themel** = bigger than gjeneral. The site uses only "i rregullt" and "me themel"; don't add a third tier without Arbri.
- Crew size and job duration are decided by the apartment's area (input for live holds, `docs/booking-system.md`).
- The nav label stays "Puna jonë". Airbnb belongs under "Për biznesin". ("Rezervoni pastrimin" as the main button was replaced on 25 Dec 2026: it is not a booking, so the label promised too much.)
- ~~No office photo yet~~: replaced on 26 Dec 2026. The office page and `/per-biznese` open with the office before/after pair.
- Arbri gave an hourly range for weekly/monthly cleaning. It is **not published** and not written in committed files until he confirms the unit, whether it is per cleaner or per team, and which services it covers.
- Hours, street address, response time and visit price: unchanged (see below). The guarantee was confirmed on 26 Dec 2026.

## Confirmed by Arbri on 26 Dec 2026

- **Guarantee**: the client writes within 24 hours of the end of the job; if one of the jobs written in the offer was not done properly, Limoni returns and fixes it free. It does not cover stains or damage that cleaning cannot remove. No refund is promised. Never word it wider than this. The Albanian wording lives in `lib/guarantee.ts` only.
- **New photos and video**: everyone in them agreed to publication: the villa owner, the office, the other homes, and every team member whose face shows. This covers the files in `media-source/new/_web-ready/` and the hero video. Originals are never committed.
- **Sofas**: use the grey pair (`divan-gri-shenja-stilolapsi`), side by side and never in a slider. The text may say the pen marks came out, never that the sofa has no marks at all. The brown pair (`divan-kafe`) is dropped for good: don't use it on any page.

## Open decisions (defaults in force until Arbri says otherwise)

- **Response time**: no "brenda X orësh" promise. Use "së shpejti".
- **Hours, street address**: none yet, show nothing. (Email, Google Maps listing, Instagram and Facebook exist, see facts above.)

## Non-negotiable rules

1. **Never fabricate**: reviews, ratings, customer counts, years in business, certifications, service-area claims, awards, or "#1 in Tirana"-style superlatives. If real data doesn't exist yet, build the UI slot and leave it clearly marked for Arbri to fill in later — don't fill it with a plausible-sounding placeholder that could ship by accident.
2. **Every form must actually work.** Every request form submits to `POST /api/kerkesa`, which saves a `ServiceRequest` (deduped by `clientRequestId`) and alerts the owner (`lib/booking/notify-owner.ts`, `docs/booking-system.md`); the customer then lands on `/kerkesa/<token>`. The email list form submits to `POST /api/lista`, which saves a `Subscriber`; without the ticked box a person gets the list once and nothing more. The older `POST /api/lead` path (`Lead` row, `notifyNewLead()`, `docs/lead-notifications.md`) keeps the same rules. The success state only shows after the row is saved; it confirms storage, not owner notification or a slot. Never log request bodies or raw Prisma errors (they can contain names and phones). No booking references, no "rezervimi u konfirmua" wording: a lead is a request for assessment, not a confirmed slot; a booking needs agreed scope, total and date. Run `npm test` after touching the form, API, pricing or install logic. Run `npm run check:media` before committing: it fails when code references a `public/` file that is missing or untracked.
3. Albanian copy only (unless explicitly building the future English version). Correct ë/ç and grammar, natural tone, no literal English-to-Albanian translation, no keyword stuffing.
4. Don't create thin pages for keywords alone. Every route needs real, useful content.
5. Mobile-first. Most local-service traffic will be on mobile.
6. Prefer editing and extending existing code over rewriting things that already work, once the initial build exists.

## Design rules (prompt 03, updated by prompt 09)

- Newsreader for headings (`SplitHeading`), Hanken Grotesk for the rest. No small labels above headings, no icons in tiles, no rounded cards, no fade-in on scroll. No italic serif kickers, no "01/02/03" numerals, no "→" arrow links, no `✓` characters (use `CheckIcon` in `components/icons.tsx`, or `components/Checklist.tsx` for a list).
- No em dashes in visible copy, `alt` or meta text.
- No empty image slots on public pages. No "Foto — …" placeholder labels.
- Body copy 18px on mobile; `text-sm` only for captions and legal text. Every tap target ≥ 48px. Never yellow text on white. Labels always above inputs.
- No carousels, autoplay, arrival popups, or fake chat widgets. One email pop-up is allowed, under the rules in prompt 09 (`components/ListPopup.tsx`, `lib/popup-rules.ts`): never on arrival, never on form or private pages. One moving picture is allowed: the silent hero video on the homepage (`components/home/HeroVideo.tsx`, `ekipi-ne-pune-telefon.mp4` and `ekipi-ne-pune-desktop.mp4` in `public/videos/`). It has no audio track, requests no video bytes before the page load event, plays only while on screen, never loads with reduced motion or Save-Data (`lib/motion.ts`), and has a visible pause button.
- Homepage heading (`components/home/Hero.tsx`): a still `SplitHeading`, "Shtëpia juaj, e pastër si kurrë më parë." No rotating words.
- Header (`components/Header.tsx`, `mainNav` in `lib/nav.ts`): black, not floating. Lemon and "Limoni Cleaning" in white, then Puna jonë · Çmimi · Shërbimet · Ekipi, the phone and the yellow main button. On phones only the logo and the menu button; the menu also lists Për biznese, FAQ and Kontakt. `offerCtaLabel` and `offerHref` in `lib/nav.ts` are the only place the main button's label and target are set (`/oferta`). A page about one service links through `offerHrefFor(key)`, which adds `?sherbimi=<key>` so the form opens with that service chosen. On `/oferta` the header is only the logo and the phone.
- Yellow top bar above the header (`components/TopBar.tsx`): "Lista falas: vendet që zakonisht harrohen kur pastroni shtëpinë". It opens the email pop-up. Not on the offer form pages or private pages (`showsTopBar` in `lib/popup-rules.ts`).
- Service pages (`components/ServicePage.tsx`; the deep-clean landing has its own file, `components/ResidentialDeepCleaningLanding.tsx`) have five parts: photo hero with one button, what is included, proof for that service (`lib/service-proof.ts`), price or "Çmimi përcaktohet pas vlerësimit", FAQ. Shared page parts are in `components/PageParts.tsx`.
- No marketing page contains a request form; the one form there is the email list sign-up on the homepage (`components/home/ListSignup.tsx`). The homepage, service pages and main content pages end in one button (`components/home/Closing.tsx`) to `/oferta` (`components/offer/OfferFlow.tsx`, questions in `lib/offer/questions.ts`). `/kerko-oferte` (`components/booking/BookingWizard.tsx`) stays as the long form with date, time of day, photos and an optional email; it submits with "Dërgo kërkesën për shqyrtim". Dates are "preferred, not held" until live holds are configured.
- Mobile action bar (`components/MobileStickyCta.tsx`, rules in `lib/phone-bar.ts`): black, two actions, **"Merrni ofertë të personalizuar"** (yellow, wide) and WhatsApp (icon with label). Never on the offer form pages (`/kerko-oferte`, `/oferta`) or private pages; it steps aside while a page hero is on screen, while someone types and while a native `<dialog open>` is on the page, which is how the email pop-up is built. The space it needs at the end of a page is the black bottom border of `body` in `app/globals.css`, also used by the consent bar. The phone number is in the header and the menu. The deep-clean landing's hero button says **"Kërko vlerësim"** (founder video script); its other buttons use the main label.
- Albanian month and weekday names are spelled out in `lib/booking/time.ts`, never taken from `Intl`: Chromium ships no `sq` locale data and falls back to English, which also breaks hydration. `tests/booking-albanian-names.test.ts` guards it.
- Optional Home Screen shortcut (`app/manifest.ts`, `components/InstallShortcut.tsx`): only in the mobile menu and the footer; never a pop-up. No service worker (nothing cached, so no stale prices).
- Founder video slot (`lib/founder-video.ts`) stays `null` until a real file, poster and Albanian captions exist (`docs/vsl-production.md`). Never a placeholder or dead play button.
- The green look's components (eyebrow labels, skyline, icon tiles, feature cards, dark bands, lemon dots, clouds) were deleted on 26 Dec 2026; don't bring them back. No illustrated people. The only testimonials are real reviews from `lib/reviews.ts`.

## Prompts

1. `prompts/01-initial-build.md` — initial build (done).
2. `prompts/02-optimization-audit.md` — polish/SEO audit (done).
3. `prompts/03-lead-first-refactor.md` — lead-first refactor (done 29 Sep 2026). Supersedes earlier pricing, `/rezervo` and `/cmimet` instructions.
4. `prompts/04-editorial-redesign.md` — editorial redesign (done).
5. `prompts/05-rishikim-teksti-shqip.md` — Albanian copy review for the business-first redesign; reply and decisions in `docs/limoni-copy-final.md`; implemented 17 Oct 2026 per `docs/limoni-redesign-strategy.md`.
7. Service-specific booking requests with manual approval and Google Calendar (5 Nov 2026): `docs/booking-system.md` (setup, states, sync limits, owner decisions). Pricing/scope templates in `lib/booking/catalog.ts`; bump `CATALOG_VERSION` when they change.
6. Assessment, pricing and mobile booking brief (4 Nov 2026, from Arbri's `Limoni-Claude-Website-Prompt.md`): audit and change log in `docs/website-audit.md`; sales replies in `docs/sales-handoff.md`; plan template in `docs/assessment-fulfillment-template.md`; video packet in `docs/vsl-production.md`.
8. `prompts/08-clarity-restructure.md`: clarity restructure (12 Nov 2026). Audit `docs/clarity-audit-2026-11.md`, plan `docs/phase2-plan-2026-11.md`, media triage `docs/media-triage-2026-11.md`, review ledger `.claude/reviews/phase2.ledger.md`.
9. `prompts/09-premium-funnel.md`: black, white and yellow look and the personal-offer funnel (from 25 Dec 2026). Tasks 0 to 7 done and released to production on 27 Dec 2026 (merge `932e315`); the live request and sign-up checks of Task 8 are open. New Albanian text: `docs/premium-copy-review.md`; ledgers: `.claude/reviews/premium-*.ledger.md`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
