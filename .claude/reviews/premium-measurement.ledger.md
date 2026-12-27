# Review ledger: premium-measurement

Branch `claude/premium-measurement-93b639`, base `34924d4`.
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class.

## Round 1 (26 Dec 2026), full working tree

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F1 | P2 | answer-in-event | components/booking/BookingWizard.tsx | `form_start` and `lead_submitted` carry the chosen service, which is an answer | Accepted, parameter removed |
| F2 | P2 | withdrawn-consent-still-sends | lib/analytics.ts | Pixel calls queued before "Refuzoj" are sent when fbevents.js arrives late | Accepted, queue emptied before `consent revoke` |
| F3 | P2 | withdrawal-not-applied | components/Analytics.tsx | A "no" is not applied on a page where measurement is not active | Accepted, a "no" always stops |
| F4 | P2 | withdrawal-not-applied | lib/consent.ts | A page restored by the Back button misses an answer given meanwhile | Accepted, `pageshow` re-reads the answer |
| F5 | P2 | funnel-miscount | components/offer/OfferFlow.tsx | Refresh counts steps twice; a "Pranoj" halfway gives steps without `offer_start` | Accepted, highest counted step kept with the answers |
| F6 | P3 | event-lost-on-landing | components/TrackView.tsx | `service_view` lost when "Pranoj" is given on the landing page | Accepted |
| F7 | P3 | refusal-not-persisted | lib/consent.ts | An older "po" survives when "jo" cannot be stored | Accepted, older answer removed |
| F8 | P3 | undocumented-exclusion | app/admin/burimet/page.tsx | List sign-ups after an offer email are not counted and nothing says so | Accepted, noted on the page |
| F9 | P3 | misleading-label | app/admin/burimet/page.tsx | "Pa reklamë" also covers ads without a name | Accepted, "Pa emër reklame" |
| F10 | P3 | focus-obscured | components/MobileStickyCta.tsx | The phone bar can sit under the consent bar | Accepted, it steps aside |
| F11 | P3 | stale-doc | docs/email-list.md | Text says measurement does not exist yet | Accepted |
| F12 | P3 | copy-without-control | app/privatesia/page.tsx | "Change your answer here" shows when there is no control | Accepted, sentence moved into the control |


## Round 2 (26 Dec 2026), full working tree

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F13 | P1 | private-url-in-measured-document | lib/analytics.ts | Private page, link to a public page, refresh, Back: the private address opens where gtag runs, and its page view carries the token | Accepted. Reproduced in the build on all three private paths. A `popstate` listener added before either script stops both and reloads; a unit test fails without it |
| F14 | P3 | funnel-miscount | components/offer/OfferFlow.tsx | `offer_start` can repeat when sending is repeated before any step was counted | Accepted, `startCounted` remembers it |
| F15 | P3 | answer-in-url | docs/measurement.md | `?sherbimi=<key>` is part of the page address that Google and Meta receive | Accepted as documentation. It names the page the visitor came from, whose address is measured anyway, and is not an answer. The parameter stays |
| F16 | P3 | withdrawal-not-applied | lib/consent.ts | A "yes" that could not be stored hides a later "no" from another tab | Accepted. Third of its class, so the invariant is written in `readConsent`: the newest answer wins, wherever it was given; with a test |

## Round 3 (26 Dec 2026), full working tree

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F17 | P3 | withdrawal-not-applied | components/Analytics.tsx | An answer that goes from "po" to none (storage cleared, or a "no" another tab could not store) leaves Google running | Accepted. The rule now has one place, `applyConsent` in `lib/analytics.ts`: measurement runs only while the answer is "po"; with a test |

Stopped after round 3: no new P0, P1 or P2, and `withdrawal-not-applied` passed three accepted findings, so its invariant is written instead of reviewing further. The F17 fix itself was checked by tests and in the browser, not by another review round.
