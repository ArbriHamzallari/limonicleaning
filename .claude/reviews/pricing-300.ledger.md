# Review ledger: pricing-300

Branch `feat/pricing-300`, base `origin/main` (`3cefc8f`), uncommitted working tree.
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class. P3 never triggers a round.

## Round 1 (23 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R1-1 | P2 | approve-with-unpriced-addons | `lib/booking/requests.ts` | Approving the original turned the starting price into the agreed total while requested sofas or mattresses had no price | Accepted. `approveOriginal` refuses it through `unpricedAddOns()`; the admin button is disabled with the reason. Reads the stored checklist, so older quotes with upholstery included stay approvable. |
| R1-2 | P2 | hint-not-rendered | `components/booking/fields.tsx` | Add-on hints on count questions were never shown | Accepted. Hints render for every question kind and are linked with `aria-describedby`. |
| R1-3 | P2 | deploy-skew-price | `app/api/kerkesa/route.ts` | A tab opened before the deploy shows 250 with upholstery included, then saves 300 without it | Accepted. The forms send `catalogVersion`; a mismatch returns 409 `prices-updated`, only when a price is calculated. Requests by quote are always accepted. |
| R1-4 | P3 | partial-exclusion-line | `lib/booking/catalog.ts` | Items not requested were missing from the exclusions once one item was counted | Accepted. |
| R1-5 | P3 | review-missing-addon-note | `components/booking/BookingSection.tsx` | The short form showed the price without the add-on note | Accepted. |
| R1-6 | P3 | stored-quote-relabel | `components/booking/ProposalView.tsx` | Older quotes now carry the label "çmim fillestar" | Rejected. Amount, rate and inclusions are unchanged; only the generic label differs. |
| R1-7 | P3 | template-contradiction | `docs/assessment-fulfillment-template.md` | Add-ons were listed under the included work | Accepted. |
| R1-8 | P3 | copy-consistency | `lib/services.ts`, `lib/content.ts` | Copy not aligned with the new rules | Partly accepted: `priceAnswer` and the deep-clean overview changed. The flagged lines in `lib/content.ts` are the owner's exact wording and stay. |

Newly accepted P1/P2: 3.

## Round 2 (23 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R2-1 | P2 | approve-with-unpriced-addons | `lib/booking/requests.ts` | The revise form, sent as prefilled, still let the customer accept the starting price as the total with add-ons unpriced | Accepted. `sendRevision` refuses a total while an add-on is still marked as priced separately, and the form explains what to do. The price stays prefilled: a blank one would send an offer with no total. |
| R2-2 | P3 | test-name-overclaims | `tests/integration/booking-flow.test.ts` | The add-on test never exercised the revised offer | Accepted. It now covers the refused prefilled offer, the corrected offer and the acceptance. |
| R2-3 | P3 | version-check-before-dedupe | `app/api/kerkesa/route.ts` | A retry of a saved request after a catalogue bump was told it had not been sent | Accepted. `findSubmitted()` runs before the version error. |

Newly accepted P1/P2: 1.

## Round 3 (23 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R3-1 | P3 | unguarded-db-lookup | `app/api/kerkesa/route.ts` | A database failure in the retry lookup or in `submitRequest` escaped the route, so the raw Prisma error could be logged | Accepted. Both calls are caught, only the error name is logged, and the customer gets the "not sent" message. |
| R3-2 | P3 | amount-unit | `lib/services.ts` | The deep-clean page title says "300 lekë/m²" without "të reja" | Rejected. It is the owner's exact title; the meta description and the page say "lekë të reja". |

Newly accepted P1/P2: 0.

## Round 4 (23 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R4-1 | P3 | copy-consistency | `app/kushtet/page.tsx` | The terms name apartments and villas for the starting price, not houses | Rejected. It is the owner's short form, used across the site; the FAQ covers houses. |

Newly accepted P1/P2: 0. Second consecutive round at zero: review closed.

## Split review (26 Dec 2026)

The working tree also held the calendar-sync change. The pricing change was separated into its own commit and that state was reviewed once by the Opus substitute (not model-diverse). Tests on that state: 149 of 149, including the local Postgres suite.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| S-1 | P3 | ledger-names-missing-function | this file, R2-3 | The row named a function that no longer exists | Fixed. |
| S-2 | P3 | docs-behind-behaviour | `docs/booking-system.md` | The add-on refusals and the `prices-updated` check are not described | Deferred. |
| S-3 | P3 | villa-page-price-not-in-form | `lib/services.ts` | The villa page states the starting price, but its form preselects a service that shows no number | Deferred to the `/oferta` flow in prompt 09. |

Newly accepted P1/P2: 0.
