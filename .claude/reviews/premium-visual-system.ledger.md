# Review ledger: premium-visual-system

Branch `feat/premium-funnel`, base `53f7aec`, uncommitted working tree (prompt 09, Task 1).
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class. P3 never triggers a round.

## Round 1 (26 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R1-1 | P2 | missing-phone-lg | `components/Header.tsx` | No phone link between 1024 and 1279px | Accepted. Icon-only phone link in that range. |
| R1-2 | P2 | focus-ring-override | `app/globals.css` | The global focus rule was unlayered and beat every component override | Accepted. Moved into the base layer. |
| R1-3 | P3 | skip-link-contrast | `app/layout.tsx` | Black skip link on the black header | Fixed: yellow with black text. |
| R1-4 | P3 | dead-code | `components/Photo.tsx` | Empty conditional class | Fixed. |
| R1-5 | P3 | dead-code | `components/InstallShortcut.tsx` | Card variant without a caller | Fixed: removed with its stored dismissal. |
| R1-6 | P3 | stale-comment | several | Comments describing the old look | Fixed. |
| R1-7 | P3 | menu-stays-open | `components/Header.tsx` | Phone menu stayed open on browser Back | Fixed: closes when the page changes. |

## Round 2 (26 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R2-1 | P2 | split-source-of-truth | `components/MobileStickyCta.tsx`, `components/LeadActions.tsx`, `app/page.tsx`, `components/ResidentialDeepCleaningLanding.tsx` | Four main buttons hardcoded the form's address next to `offerHref` | Accepted. All use `offerHref` or the new `offerHrefFor(service)` in `lib/nav.ts`. |
| R2-2 | P3 | selected-state-lost | `components/booking/BookingSection.tsx`, `components/booking/BookingWizard.tsx` | A chosen service looked the same as a hovered one | Fixed: yellow fill when chosen. |
| R2-3 | P3 | safe-area | `components/Header.tsx` | The open phone menu ignored the side safe areas | Fixed: side padding respects both insets. |
| R2-4 | P3 | dead-code | `lib/nav.ts` | `businessCtaLabel` had no caller | Fixed: used by the homepage and `lib/services.ts`. |

## Round 3 (26 Dec 2026)

Zero new P1 or P2.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R3-1 | P3 | split-source-of-truth | `components/MobileStickyCta.tsx` | The check that hides the quote button compared with a typed path only | Fixed: also compares with `offerHref`. |
| R3-2 | P3 | radius-rule | `components/BeforeAfterSlider.tsx` | The slider handle was still round | Fixed: square. |

## Round 4 (26 Dec 2026)

Zero new P1 or P2. Rounds 3 and 4 are both clean, so the review stops here.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R4-1 | P3 | commit-hygiene | `app/fonts/` | New fonts and components were untracked; `git commit -a` would leave them out and break the build | Fixed: every new file is added by name. |
