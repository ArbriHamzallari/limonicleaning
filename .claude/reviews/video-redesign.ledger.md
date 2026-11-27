# Review ledger: video-redesign (feat/video-redesign)

Reviewer: Opus substitute (not model-diverse). Stop rule: two consecutive rounds with zero newly accepted P1/P2, round 5, or a third accepted finding of one class. Diff reviews use `origin/main` as base (local `main` is stale).

## Round 1 (plan, ~/.claude/plans/users-arbrihamzallari-downloa-groovy-peacock-*.md)

Verdict: REJECT on Measured premises (Skyline payload claim had no row).
Response: accepted. Measured 27 Nov 2026 by rendering each variant with `renderToStaticMarkup` in a throwaway vitest file:

| Premise | Command | Output |
|---|---|---|
| Homepage document size on 2f4a955 | `wc -c .next/server/app/index.html .next/server/app/index.rsc` | 123003 / 49371 bytes |
| Skyline hero-left | renderToStaticMarkup + gzipSync | 5778 bytes, 1020 gzip |
| Skyline hero-right | same | 6062 bytes, 1031 gzip |
| Skyline band | same | 11718 bytes, 1697 gzip |
| Skyline silhouette | same | 11655 bytes, 1594 gzip |

Inline SVG in a server component ships twice (HTML + RSC). Homepage with hero pair + one silhouette + one band: about 35 KB raw, about 5.3 KB gzip, doubled about 10.7 KB gzip. Inline stays; no `<symbol>` ids are used, so no duplicate-id risk.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F1 | P2 | measured-premises | plan:41 | Skyline payload claimed without measurement | ACCEPT: measured above; inline kept on the numbers |
| F2 | P2 | reverses-owner-decision | prompts/04-editorial-redesign.md:127 | chips, icon tiles and card grids reverse prompt 04 and commit 750ffb0 | ACCEPT (modified): Arbri's 27 Nov request ("just like the video") is the new brief; every reversed rule is listed in docs/redesign-2026-11-video.md and in the checkpoint message so he confirms or vetoes each one on screen. Commit 750ffb0 removed uppercase labels; the chip is sentence case. |
| F3 | P2 | missing-media-fallback | lib/services.ts:875 | FeatureCard and service hero assume a photo; zyra and biznese have none | ACCEPT: FeatureCard renders an IconTile panel when no image; hero without media keeps the text column full width |
| F4 | P2 | duplicate-image | lib/services.ts:620 | related row on /per-biznese repeats stairsTeam | ACCEPT: related cards skip images already used on the page; check:images gates it |
| F5 | P2 | wrong-link-target | plan:72 | business-band cards all link to /per-biznese | ACCEPT: each card links to its own service path; only windows/facades go to /per-biznese |
| F6 | P2 | claim-misattribution | plan:72 | "50+ prona" under the business heading reads as 50+ business clients | ACCEPT: stats move to the neutral "Pse Limoni" section as plain text; StatBubble dropped |
| F7 | P2 | copy-provenance | plan:96 | plan adds more new strings than it admits | ACCEPT: every new string is listed in docs/redesign-2026-11-video.md and checked against docs/limoni-copy-final.md |
| F8 | P2 | yellow-on-white | app/page.tsx:102 | light hero keeps onDark, so the rotating word turns lemon on white | ACCEPT: hero is light; onDark dropped |
| F9 | P2 | mobile-layout-unmeasured | components/Header.tsx:78 | pill content may overflow at 360 px | ACCEPT: mobile pill keeps logo, phone icon and Menu (booking stays in the bottom bar); measured at 360 and 375 px during verification |
| F10 | P2 | hero-lcp-unmeasured | components/HeroReel.tsx:91 | reel poster moves down; priority and mobile-bar hiding change | ACCEPT: measure LCP element and poster position at 375 px; drop fetchPriority if the poster is below the fold |
| F11 | P2 | address-implied | plan:56 | "Adresa" column implies a visitable address; Maps and service area dropped | ACCEPT: column titled "Ku punojmë" with serviceAreaLine and the Google Maps link |
| F12 | P3 | header-offset-hardcoded | components/Header.tsx:101 | floating pill changes header height; scroll-mt values hard-coded | ACCEPT: one CSS variable for header offset |
| F13 | P3 | booking-title-override | components/ResidentialDeepCleaningLanding.tsx:352 | shared banner heading would override page titles | ACCEPT: banner heading stays the `title` prop; anchor stays on it |
| F14 | P3 | wrong-code-claims | app/sherbime/page.tsx:3 | /sherbime uses ServiceList; Barlow also in BookingSection; primary-deep duplicates primary-hover | ACCEPT: noted; primary-deep kept as a semantic alias for surfaces |
| F15 | P3 | stale-review-base | git | local main stale | ACCEPT: diff base is origin/main |
| F16 | P3 | skyline-content | components/Skyline.tsx | politician named in plan; religious landmarks | ACCEPT: no person named in code or comments (checked); landmarks shown to Arbri at the checkpoint |

Newly accepted P1/P2 this round: 11 (F1 to F11). Status: CONTINUE. Round 2 is the pre-commit diff review.

## Round 2 (pre-commit diff, working tree vs HEAD 2f4a955)

Two reviewers: Opus substitute (adversarial, severity contract, SETTLED brief) and `requesting-code-review`. Both ran tsc, `npm test` (107 passed) and lint (0 errors).

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F17 | P2 | focus-ring-yellow-on-white | components/booking/BookingSection.tsx:455 | `.on-dark :focus-visible` gives the white form card inside the dark banner a lemon ring on white | ACCEPT: `.on-dark .on-light :focus-visible` resets to primary; card carries `on-light`. Measured: input outline rgb(24, 74, 44) |
| F18 | P3 | header-offset-hardcoded | components/Header.tsx:101 | F12's "one CSS variable" was false: menu used `top-[5.25rem]`, variable 5.5rem, real pill 4.75rem / 5.25rem | ACCEPT (second of class): variable is 4.75rem, 5.25rem from 64rem; menu reads it. Measured pill bottom 76px at 375, 84px at 1440, equal to the variable |
| F19 | P3 | doc-comment-misplaced | lib/services.ts:874 | `cardImage` comment sat above `pageImageSrcs` | ACCEPT: moved back |
| F20 | P3 | dead-css-and-display-font | app/page.tsx:270 | `order-first` without flex; Barlow on stat numbers outside DisplayHeading | ACCEPT: wrapper `flex flex-col`, stat numbers Inter 800. Measured: number above label |
| F21 | P3 | dead-component | components/PhotoCard.tsx | no callers | ACCEPT: deleted |
| F22 | P3 | untracked-cta | components/Footer.tsx:59 | new footer WhatsApp link had no whatsapp_click event | ACCEPT: `WhatsAppButton variant="link" placement="footer"` |
| F23 | P2 | mobile-booking-path | components/Header.tsx:78 | mobile pill has no booking button; sticky bar hides over the hero | REJECT: settled in F9; measured at 375x812, the hero "Rezervoni pastrimin" sits at 400 to 456 px, inside the first screen, and the bar takes over after the hero |

Newly accepted P1/P2 this round: 1 (F17). Status: CONTINUE. Round 3 reviews the fixed tree.

## Round 3 (pre-commit diff, fixed tree vs HEAD 2f4a955)

Opus substitute, SETTLED F1 to F23 supplied; none re-raised. Reviewer ran tsc, `npm test` (107 passed), lint, check:images and check:media, all clean. Interrupted once by an API rate limit and resumed.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F24 | P3 | header-hit-area | components/Header.tsx:45 | transparent full-width sticky header at z-50 swallows taps in the 12px top strip and side gutters | ACCEPT: `pointer-events-none` on `<header>`, `pointer-events-auto` on the pill and the mobile menu. Measured at 375: `elementFromPoint(4, 40)` is outside the header; pill button and open menu still receive hits |
| F25 | P3 | accent-underline-on-light | app/page.tsx:153 | lemon underline on the light hero phone link is a weak link affordance | ACCEPT: `decoration-primary/40` on light; accent stays on dark surfaces |

Newly accepted P1/P2 this round: 0. Status: CONTINUE (first zero round; round 2 accepted F17). Round 4 reviews the fixed tree.

## Round 4 (pre-commit diff, fixed tree vs HEAD 2f4a955)

Opus substitute, SETTLED F1 to F25 supplied; none re-raised. Reviewer ran tsc, `npm test` (107 passed) and lint, all clean.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F26 | P3 | duplicate-service-card | app/page.tsx:74 | "Pas ndërtimit ose rinovimit" shown twice on the homepage, once in the business band, contradicting the /sherbime grouping | ACCEPT: removed from the business band; it stays in the services grid |
| F27 | P3 | inline-copy-duplication | app/page.tsx:95 | reason text repeats "pa pagesë" right after a title ending in "pa pagesë." | ACCEPT: text is "Pa detyrim. Në ofertë shkruhet çfarë përfshihet dhe totali." (no new claim) |

After fixes: tsc OK, lint OK, `npm test` 107 passed, `npm run build` exit 0, check:media 59 files tracked, check:images all unique.

Newly accepted P1/P2 this round: 0. Status: STOP (rounds 3 and 4 both accepted zero P1/P2).

# Change 2: reviews carousel, spark icons removed, layout fixes (working tree vs HEAD 2c9d2f5)

Own round count for this change; F1 to F27 stay SETTLED.

## Round 1

Two reviewers: Opus substitute (adversarial, severity contract, SETTLED F1 to F27; none re-raised) and `requesting-code-review`. Both ran tsc and `npx vitest run` (110 passed).

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F28 | P2 | tap-target-under-48px | components/ReviewsCarousel.tsx | review source link is an inline link about 24px tall, with no new-tab notice | ACCEPT: link `inline-flex min-h-12`, sr-only "(hapet në një skedë të re)"; render test asserts both. Measured: caption line 48px at 375 |
| F29 | P2 | missing-consent-invariant | lib/reviews.ts | nothing records the customer's agreement to publish; a private WhatsApp message with a full name would pass every check | ACCEPT: required `consent: "YYYY-MM-DD"` on every review, checked by `isPublishable`; test covers empty, malformed and missing |
| F30 | P3 | vacuous-test | tests/reviews.test.ts | sample-text loop asserts nothing on an empty list; production guard and empty render untested | ACCEPT: tests for `demoReviews()` under NODE_ENV=production and for empty render. Negative control: with both guards removed, those 2 tests fail; restored, 7 pass |
| F31 | P3 | rule-conflict-verbatim-vs-dash | lib/reviews.ts | "word for word" against "no em dashes" / Albanian only | ACCEPT: CLAUDE.md and the lib header say quotes keep the customer's punctuation and language; optional `lang` rendered on the blockquote |
| F32 | P3 | button-accessible-name | components/ReviewsCarousel.tsx | "Tjetri" / "I mëparshmi" have no object | REJECT: an `aria-label` of "Vlerësimi tjetër" does not contain the visible "Tjetri" and breaks WCAG 2.5.3 (label in name); the buttons sit inside the section labelled "Çfarë thonë klientët" and carry `aria-controls` |
| F33 | P3 | quote-semantics | components/ReviewsCarousel.tsx | `footer` in an `li` is not tied to the quote | ACCEPT: `figure` > `blockquote` + `figcaption` |
| F34 | P3 | hero-layout-unremeasured | app/page.tsx | hero changes may move the CTA and LCP that F10 and F23 relied on | ACCEPT (measured, no change needed): CTA 400 to 456 px at 375x812 (unchanged), 476 to 532 px at 1440x900; LCP is the reel poster IMG at 264 ms |
| F35 | P3 | columns-trailing-margin | components/ServicePage.tsx, app/puna-jone/page.tsx | `[&>*]:mb-5` leaves 20px under each column | ACCEPT: `-mb-5` on the three column containers |
| F36 | P3 | stale-scroll-state | components/ReviewsCarousel.tsx | end state only updated on scroll and window resize; buttons shown when nothing overflows | ACCEPT: `ResizeObserver` on the track; buttons render only when the strip overflows |
| F37 | P3 | duplicated-class-string | app/puna-jone/page.tsx | framed-video classes copied from ServicePage | ACCEPT: `framedVideo` exported from components/PortfolioVideo.tsx, used by both |
| F38 | P3 | stat-reading-order | app/page.tsx | `order-first` makes a screen reader read the label before "10+" | REJECT: settled layout from F20; a `dt` then `dd` pair is the correct description-list reading order |
| F39 | P3 | column-balance-heuristic | components/ServicePage.tsx | overview split compares text length only | REJECT: a rough balance rule by design; worst case is a slightly uneven column, no content lost |

After fixes: tsc OK, lint OK on touched files, `npm test` 114 passed, check:media 59 files tracked, no page overflow at 375 or 1440, no console errors.

Newly accepted P1/P2 this round: 2 (F28, F29). Status: CONTINUE. Round 2 reviews the fixed tree.

## Round 2

Opus substitute (adversarial, severity contract, SETTLED F1 to F39; none re-raised).

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F40 | P2 | consent-gate-bypass | components/ReviewsCarousel.tsx | a list passed in through the `reviews` prop skipped `publishableReviews`, so an unconsented review would render | ACCEPT: the component runs every list, passed in or default, through `publishableReviews`; render test with an unconsented review returns "" |
| F41 | P3 | doc-comment-misplaced | components/ServicePage.tsx:40 | orphan comment describing the removed `videoFrame` constant | ACCEPT: deleted |
| F42 | P3 | weak-date-validation | lib/reviews.ts | consent regex accepts impossible and future dates | ACCEPT: `isPastDate` (real calendar date, round trip through ISO, not after today); tests for 2026-19-40, 2026-02-30, 2999-01-01 |
| F43 | P3 | focusable-non-scrolling-region | components/ReviewsCarousel.tsx | track keeps `tabIndex=0` when nothing scrolls | ACCEPT: `tabIndex` only while the strip overflows |

After fixes: tsc OK, lint OK on touched files, `npm test` 115 passed.

Newly accepted P1/P2 this round: 1 (F40). Status: CONTINUE. Round 3 reviews the fixed tree.

## Round 3

Opus substitute (adversarial, severity contract, SETTLED F1 to F43; none re-raised). It ran tsc (clean) and vitest (115 passed).

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F44 | P3 | client-clock-gate | lib/reviews.ts | the "not after today" check runs on the build machine and again on the visitor's clock; skew changes the list and causes a hydration mismatch on a static page | ACCEPT: runtime keeps only the real-calendar-date check (`isCalendarDate`); the "consent not in the future" rule moved to tests/reviews.test.ts over the shipped list |
| F45 | P3 | stale-doc-rule | docs/redesign-2026-11-video.md | still says the testimonial scroller is not carried over (no carousels), against the 27 Nov CLAUDE.md exception | ACCEPT: rows rewritten to describe `ReviewsCarousel` and point to CLAUDE.md |

After fixes: tsc OK, lint OK on touched files, `npm test` 115 passed.

Newly accepted P1/P2 this round: 0. Status: CONTINUE (first zero round; round 4 decides).

## Round 4

Opus substitute (adversarial, severity contract, SETTLED F1 to F45; none re-raised). It ran tsc (clean), vitest (115 passed) and eslint on the touched files (clean).

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F46 | P3 | image-sizes-mismatch | components/ServicePage.tsx | a lone photoStory photo fills the column but asks for the two-photo `sizes` | ACCEPT: `sizes` follows `rest.length` ("(min-width: 1024px) 55vw, 100vw" when alone); no visible change today (the only single photo is `lowRes`) |

Newly accepted P1/P2 this round: 0. Status: STOP (rounds 3 and 4 both accepted zero P1/P2).

# Change 3: six Google Maps reviews in the carousel, `consent` renamed `approved` (working tree vs HEAD 6df95b4)

Opus substitute (not model-diverse). F1 to F46 passed in as SETTLED.

## Round 1

| ID | Sev | Class | File | Finding | Decision |
|---|---|---|---|---|---|
| F47 | P3 | duplicated-constant | lib/reviews.ts | listing URL hard-coded next to `business.googleMapsUrl` | ACCEPT: `listing = business.googleMapsUrl` |
| F48 | P3 | weak-google-link-invariant | lib/reviews.ts | any https URL satisfied the Google gate, though the rule is a link to the listing | ACCEPT: Google reviews need `url === business.googleMapsUrl`; test with another listing. Negative control: old gate restored, test fails; fixed gate, 8 pass |
| F49 | P3 | unguarded-rule | tests/reviews.test.ts | "the founder's own review is never shown" had no check | ACCEPT: shipped-list test rejects an author starting "Arbri" |
| F50 | P3 | test-timezone-boundary | tests/reviews.test.ts | UTC `today` fails a Tirana date approved just after local midnight | ACCEPT: compare against tomorrow in UTC |
| F51 | P3 | derived-month-provenance | lib/reviews.ts | months inferred from Google's relative labels | REJECT as a code change: open question for Arbri (verify each month on the listing); the header comment already records the inference |

Status: DONE. Round 1 accepted zero P1/P2; P3 never triggers a round. P3s fixed in one pass.

# Change 4: no review dates, each card as tall as its text (working tree vs HEAD 95fce64)

Opus substitute (not model-diverse). F1 to F51 passed in as SETTLED. F51 is moot: months are no longer stored or shown (Arbri, 27 Nov 2026).

## Round 1

| ID | Sev | Class | File | Finding | Decision |
|---|---|---|---|---|---|
| F52 | P3 | fragile-negative-assertion | tests/reviews.test.ts | the "no dates" regex ran over the whole markup, so a four-digit class or Maps link would fail it, and "maj"/"mars" matched inside words | ACCEPT: assert the approval date and its month are absent from the markup; month names (whole words) and years checked on the visible text only. Negative control: a month added to the caption, test fails; removed, 7 pass |

Status: DONE. Round 1 accepted zero P1/P2; P3 never triggers a round.
