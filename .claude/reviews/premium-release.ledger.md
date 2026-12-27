# Review ledger: premium-release

Branch `claude/premium-release-0e5d41`, base `main` at `3cefc8f`.
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class.

## Round 1 (27 Dec 2026), working tree on `4104a3c` plus the whole branch against `main`

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F1 | P2 | menu-state-stuck-on-route-change | components/Header.tsx | Back to `/oferta` with the phone menu open leaves the page unscrollable and the menu dead | Accepted, reproduced in Chromium at 390px, state reset on every path change, same script passes after the fix |
| F2 | P3 | deploy-doc-missing-required-secret | DEPLOY.md | The variable table omits `BOOKING_LINK_SECRET`, without which no request is saved | Accepted, row and pointers added |
| F3 | P3 | stale-cross-reference | DEPLOY.md | The migration warning still says step 3 shares the database | Accepted |
| F4 | P3 | booking-first-wording-left | app/sherbime/page.tsx | The meta description ends "rezervoni datën" | Accepted, now "kërkoni ofertën tuaj" |

## Round 2 (27 Dec 2026), working tree, earlier fixes without a review of their own, unread parts and tests

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F5 | P3 | test-can-message-owner | tests/integration/booking-flow.test.ts | With the four WhatsApp values set, the tests send real messages to the owner | Accepted, `local-db.ts` empties them |
| F6 | P3 | test-db-guard-substring | tests/integration/*.test.ts | The local database check matches anywhere in the URL | Accepted, one shared check on the host name |
| F7 | P3 | parallel-tests-share-db | vitest.config.mts | `npm test` with a test database runs three files at once on it | Accepted, one file at a time when it is set |
| F8 | P3 | doc-code-mismatch | CLAUDE.md | The submit label of the long form is shortened | Accepted, full label |

No findings above P3. The review ended here on Arbri's instruction to commit after round 2. The fixes of
round 2 (tests and documentation only) were not reviewed again.

## Rename of the two measurement variables (27 Dec 2026), working tree on `bb2b6db`

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F9 | P2 | test-blind-to-secret | tests/public-env.test.ts | `toEqual` accepts an extra `env` key whose value is unset, so a secret added there passes locally | Accepted, `toStrictEqual`; the test fails with such a key added |
| F10 | P3 | stale-env-name | prompts/09-premium-funnel.md | The prompt still gives the `NEXT_PUBLIC_` names | Accepted, renamed; note added in docs/website-audit.md |
| F11 | P3 | unvalidated-public-id | next.config.ts | Nothing checks the shape of the two IDs at build time | Not done: predates this change, and a warning stands in `.env.example`, `next.config.ts` and `docs/measurement.md` |

The fixes are one matcher in a test and documentation, so no further round was run.

## Owner alert for new people on the email list (27 Dec 2026), working tree on `df07539`

Reviewed by the Opus substitute, which is not model-diverse.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| F12 | P2 | sequence-capacity-below-stated-volume | docs/email-list.md | The daily run falls behind from about 12 ticked sign-ups a day, not 30, and raising `LIST_INSTANT_LIMIT` alone does not help | Accepted, threshold and both limits documented |
| F13 | P3 | alert-lost-on-partial-sign-up | lib/list/subscribers.ts | No alert when the sign-up stops after the row is created and the person tries again | Accepted as a documented limit; `/admin/lista` still counts the person |
| F14 | P3 | stale-invariant-comment | lib/list/admin.ts | The label helpers were imported from a file reserved for callers that check the login | Accepted, moved to `lib/list/labels.ts` |
| F15 | P3 | stale-cross-reference | prompts/09-premium-funnel.md | The prompt still said 60 emails per run | Accepted, 50 |
| F16 | P3 | copy-review-list-incomplete | docs/premium-copy-review.md | The Albanian text of the alert was missing | Accepted, added |

The fixes move two helpers without changing them and correct documentation, so no further round was run.
