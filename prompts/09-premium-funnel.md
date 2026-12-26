# Premium redesign and complete funnel: implementation plan

> For Claude Code. Read `CLAUDE.md` first, then this file, then open the pictures in `docs/design/2026-12-premium/`. Work task by task, in order. Steps use checkboxes. If the superpowers plugin is installed, use `superpowers:executing-plans`.

**Requested by Arbri, 25 December 2026.** He finds the current site childish and generic. He wants a premium brand in black, white and lemon yellow, one clear action, a pop-up, email capture, and a full path from ad to booked job.

**Goal:** Replace the current look and the scattered calls to action with one black, white and yellow site that turns visitors into a saved phone number, and turns people who are not ready into an email subscriber.

**Architecture:** Marketing pages stay static. A new `/oferta` page asks five questions and posts to the existing `POST /api/kerkesa`. A new `Subscriber` table and `POST /api/lista` handle email. The pop-up is one client component mounted in the layout. The daily cron sends the email sequence.

**Tech stack:** Unchanged (Next.js 16, Tailwind v4, Prisma, Resend, zod, vitest, Vercel). No new UI library.

**Design reference:** `docs/design/2026-12-premium/`. The `.jpg` files show how it must look. The `*.source.html` files hold the exact sizes, spacing, colours and Albanian copy. They use a canvas format (`x-dc`, `sc-if`, `{{ }}`): read the values, don't copy the format.

---

## 1. The funnel on one page

| Stage | What the visitor sees | What Limoni gets | Page or file |
|---|---|---|---|
| 1. Ad | Real proof: dirty water, before and after | A tagged click | Meta ad to `/oferta?utm_source=meta&utm_campaign=…&utm_content=<ad name>` |
| 2. Promise | "Shtëpia juaj, e pastër si kurrë më parë." with 4,8 on Google under it | Attention | Homepage hero |
| 3. Proof | Water tank, drain, reviews | Trust | Homepage |
| 4. Offer request | Five questions, one per screen | What they need, size, urgency, area | `/oferta` |
| 5. Contact | Name and WhatsApp number | **A saved lead, before WhatsApp opens** | `/oferta`, last step |
| 6. Thank-you | Starting price, then "Dërgoni videon në WhatsApp" | A conversation with context | `/kerkesa/<token>` |
| 7. Offer | Written offer and total | Agreed scope, total, date | By hand, existing admin |
| 8. After the job | Weekly or monthly cleaning, review request | Repeat income, proof | By hand, WhatsApp |

**Second path, for people who are not ready:** pop-up, yellow bar or footer form → email → free list → four emails → `/oferta`.

Everything has one main action, and it always has the same name: **"Merrni ofertë të personalizuar"**. In the hero and in the closing section it is longer: "Merrni ofertë të personalizuar për pastrimin e shtëpisë suaj". WhatsApp and phone stay visible as the second choice.

Always "ofertë", never "plan", in anything a visitor reads. Always "ofertë **të** personalizuar": without "të" it is a grammar mistake. Arbri's research (25 December) sets these rules: the headline promises the result without saying the home is already clean, the line under it says who Limoni is, and every button says what the person gets.

## 2. What each reference contributes

- **jb.online:** black, yellow and white blocks, full-width photos, square yellow buttons, headings that mix a light and a heavy weight, a free download that collects the email.
- **acquisition.com:** one clear promise, numbers right under the hero, a free personalised offer instead of "submit for a quote", one button repeated, the pop-up, the short page.
- **iman-gadzhi.com:** one full-screen photo, a lot of empty space, an elegant serif used rarely.

Take the principles only. Don't copy their text, pictures, logos or layouts.

## 3. Global constraints

- Every rule in `CLAUDE.md` stays in force except the ones section 4 replaces.
- Albanian copy only, "ju" form, correct ë and ç, no em dashes. Read every new string aloud before committing.
- Never invent reviews, numbers, dates or scarcity. The guarantee says exactly what section 4 says, nothing wider.
- Prices come from `lib/quote.ts`. Never type 300 or 24.000 into a component: Arbri will change the price.
- Body text 18px on phones, tap targets at least 48px, visible focus, reduced motion respected, no yellow text on white.
- The repo is public. **Never run `git add -A` or `git add .`** (see Task 0).
- Never log emails, phones or request bodies.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. Check the current Resend docs before writing Resend code.

## 4. Rules in CLAUDE.md that this request replaces

Arbri asked for these on 25 December 2026. Update `CLAUDE.md` in Task 1 so the file and the site agree.

| Old rule | New rule |
|---|---|
| No arrival popups | One email pop-up, under the rules in Task 6. Never on arrival, never on form or private pages |
| Never send customers automatic messages | Still true for WhatsApp, SMS and calendar. Exception: the email a person asked for, and marketing email to people who ticked the box |
| Inter everywhere, Barlow Condensed for display | Newsreader (300, 400, 500, display size) for headings, big numbers and the lead review. Hanken Grotesk (400, 500, 600, 800) for everything else |
| Header pill, `Eyebrow`, `Skyline`, clouds, `IconTile`, `FeatureCard`, `DarkBand`, rotating headline, `LemonDots` | Removed. Delete each component when it has no callers left |
| Dark green `#184A2C` as primary | Black `#000000` is primary. Green stays only in the lemon leaf and the team shirts |
| "Rezervoni pastrimin" as the main button | "Merrni ofertë të personalizuar". It is not a booking, so the old label promised too much |
| `#rezervo` booking section on every page | One button to `/oferta`. `/kerko-oferte` stays as the long form with date and photos |
| No star ratings or review counts | The Google rating and count are shown (Arbri, 25 December), under the rules in Task 2. Still no review dates |
| Homepage reviews in a carousel | A still section: rating, one long review, three short ones |
| One WhatsApp message per page only | Two more: `waOfferMessage` and `waListMessage` (Tasks 4 and 5) |

| No re-clean guarantee | Arbri said yes on 26 December 2026. Terms: the client writes within 24 hours of the end of the job, and if one of the jobs written in the offer was not done properly, Limoni returns and fixes it free. It doesn't cover stains or damage that cleaning can't remove. No refund is promised |

**Not changed, still Arbri's decision:** discounts, opening hours, response time, visit price. The defaults in `CLAUDE.md` apply.

## 5. Design tokens

**Fonts: chosen by Arbri on 25 December.** Newsreader for headings, Hanken Grotesk for text. Both are free Google Fonts to self-host. Use Newsreader's display size (`opsz` 72): the small-text cut looks heavy at this size.

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#000000` | Header, hero, dark sections, text on white and yellow |
| `--color-paper` | `#FFFFFF` | Proof, reviews, FAQ |
| `--color-lemon` | `#F5C518` | Main button, price section, top bar, progress |
| `--color-line` | `#C9C9C9` on white, `#3A3A3A` on black | Thin dividers |
| Radius | `0` | Everything |
| Shadow | none | Everything |
| H1 | `clamp(47px, 5.9vw, 86px)`, line height 1, spacing -0.025em | Hero |
| H2 | `clamp(42px, 5vw, 72px)`, same treatment | Sections |

Heading pattern: Newsreader, first half weight 300, second half weight 500, spacing -0.025em. Prices stay in Hanken Grotesk 800. No small labels above headings, no icons in tiles, no rounded cards, no fade-in on scroll.

---

## Task 0: Protect the current work

**Files:** `.gitignore`

The branch `feat/pricing-300` has uncommitted work. The folder `media-source:2026-12-vila:` holds raw phone files of a customer's home and is **not** ignored, because its name uses colons. Raw files can carry GPS data.

- [ ] Add to `.gitignore`: `/media-source*/`, `/.playwright-mcp/`, `/.claude/settings.local.json`, `/.mcp.json`. Check `.mcp.json` for keys before deciding whether it can ever be committed.
- [ ] Add `/docs/design/2026-12-premium/` to `.gitignore` too. Its pictures show the team and clients' homes, the repo is public, and Arbri has not confirmed permission yet (section 7).
- [ ] Run `git status --short` and confirm none of those appear.
- [ ] Run `npm test` and `npm run check:media`. Commit the finished 300 lekë work by naming each file, in its own commit.
- [ ] Ask Arbri before merging or pushing. Pushing `main` deploys the site.
- [ ] Create the branch `feat/premium-funnel`.

**Done when:** the working tree is clean apart from ignored files, and the pricing change is its own commit.

## Where new material comes from

Arbri's originals are in `media-source/new/`, which git ignores, sorted on 25 December: `1-homepage-video`, `2-before-after` (one folder per place), `3-reviews`, `4-portrait` (not used), `5-team-at-work`, `6-machines-and-steam`, `7-finished-rooms`, `8-villa-during-work`, `9-duplicates-and-unclear`.

**`_web-ready/` holds the 16 files the demo uses**, already cropped, converted from iPhone HDR to normal colour, and without metadata. Copy them to `public/images` and `public/videos` with the same names, only after Arbri answers the permission question in section 7.

For more photos on `/puna-jone` and the service pages, use folders 5, 6 and 7. iPhone videos here are HDR (HLG): convert with a tone map (`zscale` and `tonemap=hable` in ffmpeg), or they look grey and washed out.

- Never commit originals. Put only processed copies in `public/`, with descriptive Albanian file names and all metadata removed (location above all).
- Look at every photo and video before using it. Don't use one that shows a client's face, documents, an address or a number plate. In folder 8, `IMG_3923` shows people who are not the team: don't use it.
- Reviews go into `lib/reviews.ts` word for word, under the existing rules. The screenshot is the source and is never published. A WhatsApp message needs the client's own agreement and its date.
- If a pair is not clearly the same place, ask Arbri instead of guessing.

## Task 1: Visual system

**Files:** `app/globals.css`, `app/layout.tsx`, `app/fonts/`, `components/Header.tsx`, `components/Footer.tsx`, `components/Button.tsx`, create `components/SplitHeading.tsx`, `CLAUDE.md`

**Produces:** `SplitHeading({ as, light, bold, stacked, className })`, where `as` is `"h1" | "h2"`, `light` and `bold` are strings and `stacked` puts them on two lines. Screen readers must get one sentence with a space between the parts.

- [ ] Self-host Newsreader and Hanken Grotesk as woff2 with `next/font/local`. Include Latin and Latin Extended. Preload only what the hero uses.
- [ ] Replace the tokens in `@theme inline` with section 5. Remove the green tokens once nothing uses them.
- [ ] Header: black, not floating, lemon and "Limoni Cleaning" in white Hanken Grotesk 800, four links (Puna jonë, Çmimi, Shërbimet, Ekipi), phone, yellow button. Phone view: logo and menu button.
- [ ] Top bar above it, yellow, one line: "Lista falas: vendet që zakonisht harrohen kur pastroni shtëpinë". It opens the pop-up from Task 6.
- [ ] Apply section 4 to `CLAUDE.md`.
- [ ] Check contrast of every text and background pair (at least 4.5:1).

**Done when:** `npm run lint`, `npm test` and `npm run build` pass, and the header matches `desktop-1.jpg` and `desktop-3-and-phone-1.jpg`.

## Task 2: Homepage

**Files:** `app/page.tsx`, create `components/home/Hero.tsx`, `Facts.tsx`, `WaterProof.tsx`, `BeforeAfterPair.tsx`, `PriceCalculator.tsx`, `ServiceDoors.tsx`, `Reviews.tsx`, `Team.tsx`; test `tests/price-calculator.test.ts`

Order, and nothing else: hero, four facts, water, before and after, price, services, reviews, team, FAQ, "Jeni gati?", email form ("Ende jo?"), footer. The current phone homepage is about 19 screens. The demo is about 15 and a half. Don't go above that. On phones, hide the third small pair and one short review, as in the demo.

- [ ] Hero: the poster of the video below. H1 "Shtëpia juaj, e pastër / si kurrë më parë." Under it: "Ekip profesionist pastrimi në Tiranë. Na tregoni për shtëpinë dhe ju dërgojmë ofertën tuaj të personalizuar, pa pagesë." Then the long button, WhatsApp, and the Google rating. The poster is the LCP image: priority, correct file for the screen, AVIF or WebP. On phones the video fills the top 640px and fades to black under the text.
- [ ] Hero video: Arbri's team edit loops silently behind the headline. Both files are ready in `media-source/new/_web-ready/`: `ekipi-ne-pune-telefon.mp4` (720 x 1280) and `ekipi-ne-pune-desktop.mp4` (1620 x 900, the same vertical edit in three panels that start at different moments, because the original is vertical). Each poster is the first frame, so the change from picture to video can't be seen. Load only the file for the current screen, never both.
- [ ] Reuse the loading rules in `components/HeroReel.tsx` (poster first, video after the load event, only while on screen, never with reduced motion or Save-Data, visible pause button). Remove its link to `RotatingWords`. Keep a dark layer over the video strong enough for 4.5:1 text contrast on its brightest frame.
- [ ] Facts: 50+, 10+, 7, 3, with the labels in the reference. All four are confirmed in `CLAUDE.md`.
- [ ] Water: "Hyn ujë i pastër. / Del ky." with `uji-i-ndotur-ne-depozite-te-makines.jpg`. It stays a photo.
- [ ] Before and after: a list in `lib/proof.ts` of `{ before, after, title, service }`. Homepage, in this order: the shower (large), then office, villa stairs and drain (small). Titles: "Dushi i një banje", "Zyrë e re", "Vilë pas punimeve", "Sifoni i banjës". Label each half "Para" and "Pas" on the picture. `/puna-jone` shows all of them. Adding a pair must be one entry and two files.
- [ ] Sofas (Arbri, 26 Dec 2026): `divan-gri-shenja-stilolapsi` is one sofa from two angles and may be published. It is the fifth pair in `lib/proof.ts`, so `/puna-jone` shows it, side by side and never in a slider; Task 3 also uses it on the sofa page. The text may say the pen marks came out, never that the sofa has no marks at all. `divan-kafe` is dropped for good: don't use it on any page. The originals stay in `media-source/`.
- [ ] Price: slider from `ESTIMATE_MIN_M2` to `ESTIMATE_MAX_M2`, step 5, starting at `DEEP_CLEAN_EXAMPLE_M2`. Use `deepCleanEstimate` and `formatLek`. Test: changing `DEEP_CLEAN_RATE_LEK` changes the text, with no number written in the component.
- [ ] Guarantee: one constant, `lib/guarantee.ts`, used by the price section, the FAQ, `/oferta` and `/kushtet`, so the wording never differs.
  - Price section, under the calculator: "Diçka nuk u bë siç duhet? / Kthehemi pa pagesë." and "Na shkruani brenda 24 orëve nga përfundimi i pastrimit. Nëse një nga punët e shkruara në ofertë nuk është bërë siç duhet, kthehemi dhe e rregullojmë."
  - FAQ, "Çfarë mbulon garancia?": "Mbulon punët e shkruara në ofertën tuaj, nëse na shkruani brenda 24 orëve. Nuk mbulon njollat dhe dëmtimet që nuk hiqen me pastrim."
  - `/oferta`, under the last button: "Garanci 24 orë: nëse diçka nuk u bë siç duhet, kthehemi pa pagesë."
  - Add the full terms to `/kushtet`, and remove the "no guarantee" lines from `CLAUDE.md` and `docs/assessment-fulfillment-template.md`.
- [ ] Services: three photo links, each with the visible button "Merrni ofertë të personalizuar", to `/oferta?sherbimi=me-themel`, `/oferta?sherbimi=divane` and `/per-biznese`.
- [ ] Google rating: `lib/google-rating.ts` holds `{ rating: 4.8, count: 21, checkedOn: "2026-12-25" }` and is the only place with these numbers. It appears in the hero, in the reviews section and under the first question on `/oferta`, always as "4,8 nga 5 në Google, 21 vlerësime" and always linked to `business.googleMapsUrl`. The public listing showed 21 on 25 December. Arbri sees 24, so check the public page again on release day and use what visitors see. The fifth star is filled to 80%.
- [ ] A test fails when `checkedOn` is more than 45 days old, so the number never goes stale. Don't put the rating in JSON-LD: Google doesn't allow a business to mark up ratings of itself on its own site.
- [ ] Reviews: from `publishableReviews()`, word for word, in the layout of `desktop-2.jpg`. Lead review: Ilir C. Below it: Eralda C., Taulant Xh., Anisa M. Link: "Lexojini të gjitha në Google". Add these four to `lib/reviews.ts`, read on the public listing on 25 December, `approved: "2026-12-25"`, source Google:
  - Ilir C.: `"Shërbim jashtëzakonisht profesional dhe korrekt, i përshtatshëm për mjedise që kërkojnë seriozitet si zyra jonë e avokatisë. Stafi ishte shumë i kujdesshëm, i detajuar dhe diskret. Ambienti shkëlqen dhe prezantohet në mënyrë perfekte për klientët tanë. Rekomandim maksimal!"` (he wrote it with the quotation marks)
  - Eralda C.: `Jam shumë e kënaqur me shërbimin e Limoni Cleaning! Ekip shumë korrekt, i sjellshëm dhe profesional. Pastrimi u bë me shumë kujdes dhe ambienti shkëlqen. I rekomandoj pa hezitim!`
  - Anka P. (`lang: "en"`): `Very happy with their cleaning service! They are reliable, professional, and do their work with great care. I highly recommend them!`
  - Blue Office (`lang: "en"`): `Excellent service! The cleaning team did an absolutely outstanding job. The apartment was spotless, fresh, and perfectly prepared. They were professional, reliable, attentive to every detail, and clearly take great pride in their work. Everything was handled perfectly, and we couldn't be happier with the result. Highly recommended! ⭐⭐⭐⭐⭐`
- [ ] Put Ilir C. and Blue Office on `/per-biznese` too: they are business clients.
- [ ] Closing section, yellow: "Jeni gati? / Merrni ofertën tuaj.", "Lërini profesionistët tanë t'i japin shtëpisë suaj pastërtinë që meriton.", long button. The email form right after it opens with "Ende jo? / Merrni listën falas."
- [ ] Team section, in the place where the founder section was planned: "Nga një divan / te një vilë e tërë.", "Ekipi ynë pastron banesa, zyra, hotele dhe vila të sapondërtuara, me pajisje profesionale.", the villa at night, the button, then four team photos in one row (two by two on phones).
- [ ] **No founder section and no mention of Arbri by name on the new pages, the offer flow or the emails** (Arbri, 25 December). Say "ne" or "ekipi ynë". Emails are signed "Ekipi i Limoni Cleaning". Remove his name from the pages this plan touches, including `/rreth-nesh`, and update that rule in `CLAUDE.md`. Leave `FounderVideo` unused.
- [ ] FAQ: five questions (the guarantee is new) from `lib/content.ts`. Don't rewrite the answers in the component.

**Done when:** the page matches the pictures at 390, 768 and 1440px, has no horizontal scroll, and Lighthouse mobile shows LCP under 2.5 s and CLS under 0.1.

## Task 3: The other pages

**Files:** `components/ServicePage.tsx`, `components/ResidentialDeepCleaningLanding.tsx`, `components/PageHero.tsx`, `components/MobileStickyCta.tsx`, every route in `app/`

- [ ] Every service page uses the same five parts: photo hero with one button, what is included, proof for that service, price or "Çmimi përcaktohet pas vlerësimit", FAQ. Keep the existing confirmed copy, metadata, JSON-LD and URLs.
- [ ] Every main button goes to `/oferta?sherbimi=<key>`.
- [ ] Sticky phone bar: black, two actions, "Merrni ofertë të personalizuar" (yellow, wide) and WhatsApp (icon with label). Hidden on `/oferta`, on private pages, and while the pop-up is open.
- [ ] Delete unused components from section 4 and their tests.

**Done when:** no page shows the old green, pills, skyline or chips, all old URLs still answer, and `tests/private-navigation.test.ts` passes.

## Task 4: The offer request, `/oferta`

**Files:** create `app/oferta/page.tsx`, `components/offer/OfferFlow.tsx`, `lib/offer/questions.ts`; modify `app/api/kerkesa/route.ts`, `lib/booking/requests.ts`, `lib/booking/notify-owner.ts`, `lib/whatsapp-messages.ts`, `prisma/schema.prisma`, `app/kerkesa/[token]/page.tsx`; test `tests/offer-questions.test.ts`, extend `tests/kerkesa-route.test.ts`

**Produces:** `toRequest(answers: OfferAnswers): { service: ServiceKey; answers: Answers; priorities: string[]; timing: Timing }`, with `Timing = "sa-me-shpejt" | "kete-muaj" | "me-vone" | "po-shoh-cmimet"`.

One question per screen. Picking an answer moves on by itself.

| Step | Question | Answers |
|---|---|---|
| 1 | Çfarë doni të pastrojmë? | see the mapping below |
| 2 | Sa e madhe është prona? | slider 20 to 400, or "Nuk e di" |
| 3 | Çfarë ju shqetëson më shumë? | Kuzhina, Banja, Xhamat, Divanët dhe dyshekët, Gjithë shtëpia |
| 4 | Kur ju duhet pastrimi? | Sa më shpejt, Këtë muaj, Më vonë, Tani po shoh çmimet |
| 5 | Ku ndodhet prona? | Tiranë, Kamëz, Durrës, Tjetër |
| 6 | Ku t'jua dërgojmë ofertën? | Emri, Numri i WhatsApp-it, email (optional), consent box |

| Answer in step 1 | `service` | Extra answers |
|---|---|---|
| Apartament, me themel | `me-themel` | `propertyType: "apartament"` |
| Shtëpi ose vilë, me themel | `me-themel` | `propertyType: "shtepi"` |
| Banesën, çdo javë ose muaj | `apartamente` | `propertyType` is required there but not asked here: add the option `e-papercaktuar`, accepted by the API and hidden in the long form |
| Divanë ose dyshekë | `divane` | steps 2 and 3 become "Sa copë do të lajmë?" and "Nga çfarë materiali janë?". Save the quantity as a priority text ("Dy ose tri copë"), never as a guessed count |
| Biznes, hotel ose pallat | `tjeter` | `description: "Biznes, hotel ose pallat"` |
| Pas punimeve | `pas-ndertimit` | `propertyType` as `e-papercaktuar` |

- [ ] Write the mapping test first: every row above, plus "Nuk e di" giving `areaM2: "nuk-e-di"`, and a total only for the two `me-themel` rows.
- [ ] Add `timing`, `utmContent` and `fbclid` columns to `ServiceRequest` (nullable, one migration, nothing dropped). Validate `timing` with an enum. Allow `utm_content` up to 60 characters with the same filter as the other tags. `fbclid` up to 255 characters of `[A-Za-z0-9_-]`.
- [ ] Extend `lib/attribution.ts` the same way. Update `tests/attribution.test.ts`.
- [ ] Post to `/api/kerkesa` with `clientRequestId`, `catalogVersion`, `startedAt`, `pagePath: "/oferta"`. Keep the honeypot and the 3 second rule. A failed request keeps every answer and shows the server's message with a WhatsApp button.
- [ ] The number is saved **before** WhatsApp opens. After saving, fire the events in Task 7, then `window.location.assign(statusUrl)`.
- [ ] Restyle the top of `/kerkesa/[token]` for a new request, as in `thank-you.jpg`: "E morëm kërkesën.", the starting price when there is one, then the button "Dërgoni videon në WhatsApp".
- [ ] `waOfferMessage({ serviceLabel, areaM2, zone })` returns: `Përshëndetje! Dërgova kërkesën në faqe: <serviceLabel>, <areaM2> m², <zone>. Po ju dërgoj një video.` Leave out unknown parts. No name, phone or token in it.
- [ ] The owner email shows timing and ad name first, so "Sa më shpejt" is answered first.
- [ ] Below step 1 only, show the water photo and three reviews, for people who arrive straight from an ad.
- [ ] Back button, browser Back, keyboard, and focus moved to each new question. Answers survive a refresh in `sessionStorage`, but never the name, phone or email.
- [ ] Add `/oferta` to the sitemap. Every "kërkesë" text still says it is a request, not a booking.

**Done when:** the route tests pass, and one real test request from a phone reaches the database, the owner email and `/kerkesa/<token>` with the right ad name.

## Task 5: Email list

**Files:** `prisma/schema.prisma`, create `lib/list/subscribers.ts`, `lib/list/emails.ts`, `lib/list/send.ts`, `app/api/lista/route.ts`, `app/api/lista/webhook/route.ts`, `app/cregjistrohu/[token]/page.tsx`, `components/ListForm.tsx`; modify `lib/booking/maintenance.ts`, `app/privatesia/page.tsx`, `app/robots.ts`, `next.config.ts`; test `tests/list-route.test.ts`, `tests/list-sequence.test.ts`

```prisma
model Subscriber {
  id               String    @id @default(cuid())
  email            String    @unique // lower case, trimmed
  marketingConsent Boolean   @default(false)
  consentText      String?   // the exact sentence shown next to the box
  consentAt        DateTime?
  source           String    // "popup" | "footer" | "oferta"
  utmSource        String?
  utmCampaign      String?
  utmContent       String?
  tokenHash        String    @unique
  tokenEnc         String
  listSentAt       DateTime?
  step             Int       @default(0)
  nextSendAt       DateTime?
  unsubscribedAt   DateTime?
  convertedAt      DateTime? // sent a cleaning request with the same email
  createdAt        DateTime  @default(now())

  @@index([nextSendAt])
  @@map("subscribers")
}
```

**Consent rules.** The box is never ticked in advance. Without the tick, the person gets the list they asked for and nothing else. With the tick, they get the sequence and later notifications. Store the exact sentence, the time and the source. Every email has a one-click unsubscribe. This follows the direction of Albania's Law 124/2024 and the Commissioner's 2025 instruction on direct marketing. It is not legal advice: Arbri should have the privacy text checked.

- [ ] `POST /api/lista`: zod, honeypot, rate limit by IP, always the same answer for new and existing addresses, so nobody can test who is on the list. A second sign-up may add consent but never removes an unsubscribe unless the box is ticked again.
- [ ] A repeated sign-up resends the list at most once per 24 hours.
- [ ] Reuse `lib/booking/tokens.ts` for the unsubscribe token. The link opens a page with one button, because mail scanners open links by themselves. Also support the one-click `List-Unsubscribe` and `List-Unsubscribe-Post` headers.
- [ ] Add `/cregjistrohu` to `PRIVATE_PREFIXES`, to the private headers and to robots.
- [ ] The daily cron sends due emails: `marketingConsent = true`, no `unsubscribedAt`, no `convertedAt`, `nextSendAt <= now`. At most 60 per run, so owner alerts always fit in Resend's free limit of 100 emails a day. Claim the row before sending, so a second run never sends twice.
- [ ] When a request arrives with the same email, set `convertedAt`. The sequence stops.
- [ ] Sync people with consent to a Resend segment named "Lista Limoni". Arbri then writes notifications in Resend under Broadcasts, with no code. A signed Resend webhook records unsubscribes and bounces back into the table.
- [ ] Send from `lista@limonicleaning.com`, reply to `info@limonicleaning.com`. Add a DMARC record if there is none.
- [ ] Add a "Lista" page in `/admin`: totals by source and ad, export as CSV, delete a person on request.
- [ ] Update the privacy page: what is stored, why, Resend as processor, how to leave, how to be deleted.

**Tests to write:** no tick means no sequence; unsubscribe stops it; converting stops it; running the cron twice sends once; an existing address gets the same response as a new one; no email address appears in logs.

### The emails

| No. | When | Subject | One idea | Button |
|---|---|---|---|---|
| 1 | At once | Ja lista: vendet që harrohen | The list, room by room (copy in `email-1.source.html`) | Merrni ofertë të personalizuar |
| 2 | Day 2 | Ky ujë doli nga një larje | Proof | Merrni ofertë të personalizuar |
| 3 | Day 5 | Sa kushton një pastrim me themel? | Price, honestly | Llogaritni çmimin |
| 4 | Day 9 | Çfarë shkruhet në ofertën tuaj | How it works | Merrni ofertë të personalizuar |
| 5 | Day 14 | Ta planifikojmë, apo jo tani? | A simple question | Na shkruani në WhatsApp |

Bodies for 2 to 5. Short, plain, one photo at most, signed "Ekipi i Limoni Cleaning". Numbers come from `lib/quote.ts`.

2. "Në foto është depozita e makinerisë sonë pas një larjeje. Uji hyri i pastër. Divanët dhe dyshekët mbajnë pluhur që nuk duket. Nëse doni ta shihni çfarë del nga i juaji, na tregoni sa copë keni dhe ju dërgojmë ofertën."
3. "Për apartamente, shtëpi dhe vila, pastrimi me themel nis nga {rate} lekë të reja/m². Për {example_m2} m² janë {example_total} lekë të reja. Divanët, dyshekët dhe qilimat kanë çmimin e tyre. Totalin e merrni me shkrim para se të vendosni."
4. "Oferta ka tri pjesë: punët që përfshihen, punët që nuk përfshihen dhe totalin. Na duhen vetëm sipërfaqja, zona dhe një video e shkurtër. E përgatisim pa pagesë dhe nuk keni detyrim të rezervoni."
5. "A e keni ende në mendje pastrimin? Nëse po, na shkruani një fjalë në WhatsApp dhe gjejmë ditën. Nëse jo tani, s'ka problem: lista ju mbetet."

After that, at most two notifications a month, written by Arbri: a before and after, free dates that are really free, or seasonal advice.

**Done when:** all tests pass, and a real sign-up from a phone receives email 1, unsubscribes in one click and receives nothing more.

## Task 6: The pop-up

**Files:** create `components/ListPopup.tsx`, `lib/popup-rules.ts`, `components/ConsentBar.tsx`; modify `app/layout.tsx`; test `tests/popup-rules.test.ts`

**Produces:** `shouldOffer(state: PopupState, now: number): boolean` as a pure function.

Copy: "Shtëpia duket e pastër. / Po këto vende?", "Merrni falas listën e vendeve që zakonisht harrohen, dhomë pas dhome.", button "Më dërgoni listën", then "Ma dërgoni në WhatsApp" and "Jo tani".

| Rule | Value |
|---|---|
| Opens | After 35 seconds and at least 25% scroll, or at 50% scroll. On desktop also when the pointer leaves through the top, after 15 seconds |
| Never opens | On arrival, on `/oferta`, `/kerko-oferte`, `/privatesia`, `/kushtet` or a private path, while a form field has focus, or while the consent bar is open |
| How often | Once per visit. After "Jo tani": 21 days. After sign-up or a request: never again |
| By click | The yellow bar opens it any time |
| Phone | A sheet from the bottom, at most 60% of the screen, page still visible behind it |
| Closing | X of 48px, Escape, click outside, "Jo tani" |

- [ ] Test `shouldOffer` first, one test per row.
- [ ] Use the native `<dialog>` element. Focus goes to the heading, not the field, so the phone keyboard doesn't jump up. Return focus on close.
- [ ] Storage failures count as "already seen": if the browser can't remember, don't nag.
- [ ] `waListMessage`: "Përshëndetje! Dua listën falas të vendeve që harrohen kur pastroj shtëpinë." This starts a normal chat, and Arbri sends the list by hand.
- [ ] Load the component after the page is idle. It must not affect LCP or CLS.

**Done when:** it behaves as the table says on a real iPhone and in the Instagram in-app browser.

## Task 7: Measurement

**Files:** `lib/analytics.ts`, `components/Analytics.tsx`, create `lib/consent.ts`, `app/admin/burimet/page.tsx`; extend `tests/private-navigation.test.ts`

- [ ] A small consent bar with two equal buttons, "Pranoj" and "Refuzoj". GA4 and the Meta Pixel load only after "Pranoj". Everything on the site works after "Refuzoj".
- [ ] New events: `offer_start`, `offer_step` (step number only), `list_offer_view`, `list_signup`, `calculator_use`. Keep `lead_submitted`. No names, phones, emails or answers in any event.
- [ ] Check in Vercel whether `NEXT_PUBLIC_GA_MEASUREMENT_ID` already has a production value before adding one. Neither ID is secret. Never add a Meta access token to a `NEXT_PUBLIC_` variable.
- [ ] Meta Pixel (`NEXT_PUBLIC_META_PIXEL_ID`): `PageView`, `Lead` on a saved request, `CompleteRegistration` on a list sign-up. Never on private paths, with the same protection as GA4. Turn off automatic advanced matching.
- [ ] `/admin/burimet`: one row per ad (`utmContent`) with requests, confirmed and completed jobs, and list sign-ups, for the last 7, 30 and 90 days.
- [ ] Update the cookie part of the privacy page.

**Ad links.** Paste in Ads Manager under URL parameters: `utm_source=meta&utm_campaign={{campaign.name}}&utm_content={{ad.name}}`. Ad names must use only letters, digits, `-`, `_` and `.`, or the site drops them.

**Done when:** a test click with those parameters shows up in `/admin/burimet` under the right ad.

## Task 8: Release

- [ ] `npm run lint`, `npm test`, `npm run test:integration`, `npm run check:media`, `npm run build`.
- [ ] Look at every page at 390, 768 and 1440px and fix what differs from the pictures.
- [ ] Albanian read-through of every new string. List the new strings for Arbri.
- [ ] Deploy to a Vercel preview. Use a separate preview database, so test leads never reach the real one.
- [ ] Arbri approves the preview on his own phone. Only then merge.
- [ ] After release, send one real request and one real sign-up, and check both alerts.
- [ ] Update `docs/` and the prompt list in `CLAUDE.md`.

Ship in this order if time is short: Tasks 0, 1, 2, 4 and 7 first. Ads can run to `/oferta` from then on. Tasks 5 and 6 next, then 3. While Tasks 5 and 6 are missing, leave out the yellow bar and the email form, so nothing leads nowhere.

---

### Headlines to test later

Change one at a time, only once `/oferta` and the homepage get at least 100 visits a week each: "Shtëpia juaj, në pastërtinë që meriton." and "Sa e pastër është vërtet shtëpia juaj?". The second also works as an ad headline.

## 6. Cases most likely to go wrong

1. Instagram's in-app browser blocks storage. The offer questions and pop-up must still work.
2. The phone number is typed as 068, +355 or 00355. `normalizePhone` handles it, and the error must sit under the field.
3. The visitor double-taps "Dërgoni kërkesën". Only one request is saved (`clientRequestId`).
4. Arbri changes the price while someone has the page open. The server answers 409: keep the answers and offer a refresh.
5. Someone enters another person's email. That person gets one list, no sequence without the tick, and can leave with one click.

## 7. What Arbri provides

| Needed | For | Until then |
|---|---|---|
| More before and after pairs, same angle, same distance | `/puna-jone` | The four pairs in the demo |
| New price, if it changes | `lib/quote.ts` | 300 lekë/m² |
| GA4 ID: **received 26 December, `G-YW2M14JWSF`** | Task 7, `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Set it in Vercel (Production only) when the consent bar is ready, not before |
| Meta Pixel ID (Dataset ID): **received 26 December, `1728598761974945`** | Task 7, `NEXT_PUBLIC_META_PIXEL_ID` | Same rule: Vercel Production only, when the consent bar is ready |
| Permission for the new photos and video: **given by Arbri, 26 December 2026**, for the villa owner, the office, the other homes, and every team member whose face shows | `_web-ready/`, hero video | May be published |

## 8. Numbers to watch every Monday

| Step | Formula |
|---|---|
| Offer start rate | `offer_start` / visits to `/oferta` |
| Offer completion | `lead_submitted` / `offer_start` |
| Reply rate | Requests that answered on WhatsApp / requests |
| Close rate | Completed jobs / requests |
| Cost per job | Ad spend / completed jobs |
| Pop-up sign-up | `list_signup` / `list_offer_view` |

Fix the weakest step first, one change at a time. Don't judge a change on fewer than about 100 visits to that step.
