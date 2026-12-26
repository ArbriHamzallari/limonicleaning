# Review ledger: premium-oferta

Branch `feat/premium-funnel`, base `551f584` (prompt 09, Task 4).
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class. P3 never triggers a round.


## Round 1 (26 Dec 2026), mapping, schema, API and owner notification

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R1-1 | P2 | lost-add-on-invariant | `lib/offer/questions.ts`, `lib/booking/catalog.ts` | Sofas chosen with a deep clean were only a priority text, so a total could go out with sofas unpriced | Fixed: hidden `extras` option, listed in the checklist as needing its own price. |
| R1-2 | P3 | test-title-overclaims | `tests/integration/booking-flow.test.ts` | The title covers a request without timing or ad, the test did not | Fixed: case added. |
| R1-3 | P3 | validation-drift | `app/api/kerkesa/route.ts` | Ad values were filtered by two separate rules in browser and API | Fixed: one shared `cleanAdValue`. |
| R1-4 | P3 | substring-on-json | `lib/attribution.ts` | Stored tags were recognised by searching the JSON text | Fixed: checks keys. |
| R1-5 | P3 | wrong-noun | `lib/offer/questions.ts` | "Gjithë shtëpia" was offered for construction work in any kind of property | Fixed: "Gjithë ambienti". |


## Round 2 (26 Dec 2026), the page, its flow and the confirmation screen

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R2-1 | P2 | idempotency-lost-on-remount | `components/offer/OfferFlow.tsx` | Going back a question after a lost answer made a new request id, so the retry was saved twice; name and phone were wiped | Fixed: fields, request id and sending state live in `OfferFlow`, in memory only, and the answers cannot change while a request is on its way. Browser check: one row. |
| R2-2 | P3 | stale-business-kind | `lib/offer/questions.ts` | The kind of business from a page stayed after answering the first question again | Fixed: `answerTo` drops it; test added. |
| R2-3 | P3 | contradictory-video-ask | `components/offer/RequestReceived.tsx` | Someone who uploaded media was still asked for a video | Fixed: own heading, text, button and message; tests added. |
| R2-4 | P3 | received-screen-after-reply | `app/kerkesa/[token]/page.tsx` | Answering the owner's question showed the new-request screen again | Fixed: "E morëm përgjigjen tuaj"; integration test added. |
| R2-5 | P3 | concern-missing-from-scope | `lib/offer/questions.ts` | Windows as the main worry were missing from the written scope | Fixed: also saved as `extras: ["xhamat"]`; a test proves the price does not change. |
| R2-6 | P3 | stale-docs | `README.md`, `CLAUDE.md` | Old table and route names | Fixed in `README.md`. `CLAUDE.md` is outside this task; its lines are in the report. |

## Round 3 (26 Dec 2026), full diff: no P0, P1 or P2

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R3-1 | P3 | whatsapp-missing-on-409 | `components/offer/OfferFlow.tsx` | After a price change only "Rifreskoni faqen" was offered | Fixed: the WhatsApp button follows every failed request. |
| R3-2 | P3 | headline-price-without-transport-note | `components/offer/RequestReceived.tsx` | The transport note for places outside Tirana was only further down the page | Fixed: shown next to the price; test added. |
| R3-3 | P3 | throw-leaves-busy | `components/offer/OfferFlow.tsx` | An exception before the `try` would leave the button busy | Fixed: busy is set right before the `try`. |
| R3-4 | P3 | dead-back-presses | `components/offer/OfferFlow.tsx` | After sending, leftover history entries repeated question 1 | Fixed: skipped. Browser check: normal Back and Forward unchanged. |
| R3-5 | P3 | flow-logic-untested | `tests/offer-page.test.ts` | The wiring of the flow has no automated DOM test | Not changed: it needs a new DOM test dependency. The mapping, saved answers, request id and API are unit tested; the wiring was checked in a real browser. |

## Round 4 (26 Dec 2026), full diff: no P0, P1 or P2. Second clean round in a row, so the review stops.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R4-1 | P3 | stale-docs | `README.md` | The local test named log lines of the old path | Fixed: names the `notifyStatus` value. |
| R4-2 | P3 | stale-docs | `docs/lead-notifications.md` | The steps describe the old `/api/lead` path as the live one | Fixed: note at the top points to the current path. |
| R4-3 | P3 | stale-docs | `app/privatesia/page.tsx` | Listed a third stored item that no code stores | Fixed: two items. |
| R4-4 | P3 | stale-docs | `app/privatesia/page.tsx` | "No address, no photos" contradicted the next paragraph | Fixed: sentence removed. |
| R4-5 | P3 | comment-wording | `lib/nav.ts` | The manifest and two redirects also open `/kerko-oferte` | Fixed. |
| R4-6 | P3 | clock-skew | `app/api/kerkesa/route.ts` | A phone clock ahead of the server was refused as "too fast" | Fixed: a negative fill time passes; test added. |
