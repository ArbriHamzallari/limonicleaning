# Review ledger: premium-homepage

Branch `feat/premium-funnel`, base `6bfa12d`, uncommitted working tree (prompt 09, Task 2).
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class. P3 never triggers a round.


## Round 1 (26 Dec 2026)

Two reviewers, one on code and one on requirements. Findings both raised are listed once.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R1-1 | P2 | overlay-covers-content | `components/home/HeroVideo.tsx:90`, `Hero.tsx:64` | The pause button covers the end of the Google rating line on phones about 345 to 367px wide | Fixed: the button sits at the page margin on phones and the rating line keeps clear of it; measured at 11 widths from 320 to 819px. |
| R1-2 | P3 | analytics-gap | `components/home/ServiceDoors.tsx:51` | The three service doors send no `quote_cta_click` | Fixed: `TrackedLink`. |
| R1-3 | P3 | missing-empty-guard | `components/ServicePage.tsx:236` | The reviews heading on `/per-biznese` renders even with no business review, and nothing says the reviews come from Google | Fixed: `BusinessReviews` renders nothing without a review and carries the linked rating. |
| R1-4 | P3 | rating-wording | `components/home/Reviews.tsx:23` | The visible rating line adds "me", which the fixed wording does not have | Fixed: the visible line is cut from `googleRatingText`. |
| R1-5 | P3 | stale-media-choice | `components/home/HeroVideo.tsx:9`, `Hero.tsx:31` | The 820px media query is written twice, and rotating a tablet keeps the first file | Fixed for the constant (`lib/hero-media.ts`). The file is not chosen again on rotation: `object-cover` handles it and a second download costs more. |
| R1-6 | P3 | duplicate-announcement | `components/home/PriceCalculator.tsx:39` | The slider value and the total are both announced | Rejected: `aria-valuetext` is only "80 metra katrorë"; it does not contain the total, so the two announcements differ. |
| R1-7 | P3 | undefined-css-variable | `components/FaqItem.tsx:26` | `--fg-muted` is not set outside `Section` | Fixed: falls back to `currentColor`. |
| R1-8 | P3 | image-sizes | `components/home/BeforeAfterPair.tsx:17` | `sizes` says 200px where `/puna-jone` shows about 264px and more | Fixed: `sizes` follows the widths measured on both pages. |
| R1-9 | P3 | stale-reference | `lib/photos.ts`, `SITE_OVERVIEW.md:21` | `videos.workReel` and the overview still describe the old homepage reel | Fixed: entry removed, overview rewritten; the two reel files stay in `public/`. |
| R1-10 | P3 | brittle-test | `tests/proof.test.ts` | The test fixes all five titles, so adding a pair breaks it | Fixed: the test fixes the first four and checks the fifth is present. |
| R1-11 | P3 | test-coverage | `tests/homepage-sections.test.ts` | Nothing asserts the pair and the review hidden on phones | Fixed: two tests added. |
| R1-12 | P3 | design-mismatch | `components/home/*` | At 768px the facts, pairs, reviews and team photos use fewer columns than the design source | Fixed: columns from 720px. The service doors stay stacked: the design would leave the third one alone in a row. |
| R1-13 | P3 | out-of-scope | `app/admin/kerkesa/[id]/page.tsx:67` | Prefilled WhatsApp messages name the founder | Rejected for this task: owner panel, not the homepage. Reported as a follow-up. |

## Round 2 (26 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R2-1 | P3 | phone-bar-hidden-by-slider | components/MobileStickyCta.tsx | The phone action bar disappears while the m² slider has focus | Fixed: `lib/opens-keyboard.ts` leaves range inputs out, with a test |
| R2-2 | P3 | stale-doc | SITE_OVERVIEW.md | Navigation, fonts and design system describe the old look | Fixed: rewritten to match `lib/nav.ts` and CLAUDE.md |
| R2-3 | P3 | image-sizes | components/home/Team.tsx | `sizes` changes at 820px, the grid at 720px | Fixed: both change at 720px |
| R2-4 | P3 | layout-orphan | components/home/BeforeAfter.tsx | The fourth pair sits alone in its row between 820 and 1099px | Fixed: hidden until the grid has three columns (1100px), with a test |

Zero new P1 or P2.

## Round 3 (26 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R3-1 | P3 | stale-doc | SITE_OVERVIEW.md | Section 6 still names the homepage Airbnb block and `LeadForm` | Fixed: both removed |

Zero new P1 or P2. Second round in a row, so the review stops here.

Found by the author during round 3: `max-[819px]` and `max-[1099px]` compile to "not (min-width: 819px)" and "not (min-width: 1099px)", so a screen exactly 819px or 1099px wide got neither the narrow rule nor the wide layout. Changed to 820 and 1100 in `Hero.tsx`, `Reviews.tsx` and `BeforeAfter.tsx`, tests first.
