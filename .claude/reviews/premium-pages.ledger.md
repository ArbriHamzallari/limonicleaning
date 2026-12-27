# Review ledger: premium pages (prompt 09, Task 3)

Branch `feat/premium-funnel`, base `a7e70f6`. Reviewer: Opus substitute (Codex is not installed; not model-diverse).
Stop rule: two consecutive rounds with zero newly accepted P1/P2, round 5, or a third accepted finding of one class.

## Chunk 1: service pages, deep-clean landing, phone bar

### Round 1 (26 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F1 | P2 | price-scope-contradiction | components/ResidentialDeepCleaningLanding.tsx | Price said "apartamente dhe vila" next to a calculator that includes houses | Accepted. Houses added there and in the other visible price sentences. The meta description is unchanged, because the brief keeps metadata as it is |
| F2 | P2 | photo-context | lib/service-proof.ts | Uncaptioned stairs photo of a multi-storey house as the /per-biznese hero | Accepted. The page opens with the office pair; the stairs photo is shown with its caption |
| F3 | P3 | split-title-contract | lib/split-title.ts | The light half could be only a connector | Accepted. The split moves further on, or the title is all bold; tested on every rendered heading |
| F4 | P3 | heading-scale | components/PageParts.tsx | H1 smaller than the brand scale | Kept on purpose: long titles in half-width columns. Reported to Arbri as a CLAUDE.md line |
| F5 | P3 | phone-bar-first-paint | components/MobileStickyCta.tsx | The bar flashed over the hero before hydration | Accepted. Hidden until measured |
| F6 | P3 | nested-related-links | components/ServicePage.tsx | Related links render only with three or more questions | Rejected. A test requires the FAQ section on every page, so the case fails before release |
| F7 | P3 | lcp-priority | components/home/BeforeAfterPair.tsx | Hero pair without fetch priority | Accepted. First image of a hero pair is high priority |
| F8 | P3 | test-gap | tests/ | Observer wiring untested; captions untested | Partly accepted. Captions are tested. The wiring needs a DOM library that is not installed; it is checked in a browser instead |
| F9 | P3 | repeated-copy | components/ServicePage.tsx | The assessment sentence appeared twice on some pages | Accepted. Shown once; tested |

### Round 2 (26 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F10 | P2 | photo-context | components/PageParts.tsx | Uncaptioned stairs photo of a multi-storey house as the hero of the shared-areas page | Accepted. Invariant: `PhotoHero` requires a caption and always shows it; tested on every service page |
| F11 | P3 | photo-context | lib/service-proof.ts | Bedroom photo on the hotel page can be read as a hotel job | Kept with its caption, which claims no hotel. Reported to Arbri, who can name the setting or drop it |
| F12 | P3 | test-gap | tests/deep-clean-landing.test.ts | Landing lists, closing and duplicate images untested | Accepted. Tests added |
| F13 | P3 | dead-code | components/LeadActions.tsx | Three pieces without callers | Accepted. Deleted in the last chunk |
| F14 | P3 | docs-drift | lib/services.ts | Comment named an old default label | Accepted for the code comment. `CLAUDE.md` lines go to Arbri in the report |

## Chunks 2 and 3: other routes, deletions

### Round 3 (26 Dec 2026, whole working tree)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F15 | P2 | stale-idempotency-key | components/booking/BookingWizard.tsx | The request id was never renewed, so an edited retry after a lost answer returned the first row and dropped the edit | Accepted. `requestIdFor()` gives an edited form a new id and an identical retry the same one; tested |
| F16 | P3 | dropped-lead-fields | components/booking/BookingWizard.tsx | The long form lacked the optional email and time of day that the deleted form had | Accepted. Both added; the API already took them |
| F17 | P3 | invisible-progress | components/booking/BookingWizard.tsx | Lemon on light grey progress bars could not be told apart | Accepted. Lemon on a black track |
| F18 | P3 | contradictory-price-heading | components/ServicePage.tsx | The villa heading said the price waits for the assessment, above a published starting price | Accepted. `priceTitle` for the villa page; tested |
| F19 | P3 | orphaned-code-with-green-tests | lib/service-index.ts, lib/booking/ | Code without a caller in the interface | Partly accepted. `isPageKey` and `isServiceSlug` deleted. The live-slot helpers stay until opening hours exist; reported to Arbri |
| F20 | P3 | weak-assertion | tests/content-pages.test.ts | The preselection test only checked that two pages differ | Accepted. Every key must open its own questions |

### Round 4 (26 Dec 2026, whole working tree)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F21 | P2 | idempotency-media-conflict | lib/booking/requests.ts | Consequence of F15: after a lost answer, an edited form with photos was refused, because the photos already belonged to the first request | Accepted. Photos move to the newer request when the draft key matches and the older request is still `PENDING_REVIEW`; tested against a local Postgres, including the wrong key and an already handled request |
| F22 | P3 | privacy-copy-email | components/booking/BookingWizard.tsx | The line under the contact step mentions the number, not the optional email | Kept. Arbri confirmed the wording, and `/privatesia` covers email. Reported to Arbri |

### Round 5 (26 Dec 2026, whole working tree, last round by the cap)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F23 | P2 | idempotency-hold-conflict | lib/booking/requests.ts | With live holds on, an edited resend after a lost answer finds its own slot taken | Deferred. Not reachable while live holds are off. The invariant (one open form, one open request) needs a stored form key; written down as a precondition for live holds in `docs/booking-system.md` |
| F24 | P3 | missing-audit-event | lib/booking/requests.ts | The older request lost its photos without a trace in its history | Accepted. Both requests get a history entry, and the comment is corrected; tested |

Stopped at round 5. No open P0 or P1.
