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
