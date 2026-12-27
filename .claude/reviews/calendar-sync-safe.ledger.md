# Review ledger: calendar-sync-safe

Branch `feat/pricing-300`, base `origin/main` (`3cefc8f`), uncommitted working tree (on top of the pricing change, see `pricing-300.ledger.md`).
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class. P3 never triggers a round.

## Round 1 (23 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R1-1 | P2 | sync-lost-update | `lib/booking/calendar-sync.ts` | A sync overtaken by a cancellation or an approval recorded its old result as SYNCED | Accepted. Results are saved only if `updatedAt` is unchanged, else the sync runs again (3 attempts, then FAILED). |
| R1-2 | P2 | alert-claim-stuck | `lib/booking/notify-owner.ts` | An alert interrupted after its claim, or failed, was never sent again | Accepted. A stale or failed claim can be taken again; the daily job resends; Resend gets an idempotency key. |
| R1-3 | P2 | expiry-overwrites-confirmation | `lib/booking/maintenance.ts` | Hold expiry could cancel a request accepted between its read and its write (dormant while `holdHours` is unset) | Accepted. Expiry applies only to an unchanged row. |
| R1-4 | P3 | post-commit-step-throws | `lib/booking/requests.ts` | A job sheet failure after a saved approval was reported as a failed approval | Accepted. `afterConfirmed()`; the owner page can create the missing sheet. |
| R1-5 | P3 | completed-block-deleted | `lib/booking/calendar-sync.ts` | Completing a job deleted its calendar block | Accepted. |
| R1-6 | P3 | unbounded-recursion | `lib/booking/requests.ts` | A stored link that can't be decrypted made the duplicate path call itself without end | Accepted. A new link is issued instead. |
| R1-7 | P3 | raw-error-message | `lib/booking/notify-owner.ts` | A log line could contain the raw error message | Accepted. Only the error name is logged. |

Beyond the findings: every status change in `lib/booking/requests.ts` is conditional on the status it was decided on (`changeStatus()`).

Newly accepted P1/P2: 3.

## Round 2 (23 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R2-1 | P2 | saved-retry-refused | `app/api/kerkesa/route.ts` | A retry of a saved request was refused because of its date, without its link | Accepted. `findSubmitted()` runs before every other check. |
| R2-2 | P2 | stale-decision-base | `lib/booking/requests.ts` | An offer replaced in parallel could still be accepted or declined | Accepted. `answerProposal()` applies only to an offer that is still PROPOSED; the approval uses it too. |
| R2-3 | P2 | offer-without-reservation | `lib/booking/requests.ts` | A price-only offer after a hold expiry said "held" with nothing reserved (dormant while `holdHours` is unset) | Accepted. The time is held again, or the offer is refused because it was taken. |
| R2-4 | P3 | maintenance-poison-row | `lib/booking/notify-owner.ts` | An unreadable saved offer stopped the alert and the rest of the maintenance run | Accepted. The alert is sent with the link only. |
| R2-5 | P3 | demo-request-alerted | `lib/booking/maintenance.ts` | Maintenance alerted the owner about development demo requests | Accepted. They are saved as `skipped (demo)`. |

Invariant for the R1-1, R1-3 and R2-2 family: a write based on an earlier read applies only if what it read is unchanged (`saveIfUnchanged`, `changeStatus`, `answerProposal`, the conditional expiry).

Newly accepted P1/P2: 3.

## Round 3 (23 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R3-1 | P2 | hold-age-from-request-creation | `lib/booking/maintenance.ts` | A new offer on an old request lost its time at the next maintenance run (dormant while `holdHours` is unset) | Accepted. The age counts from the hold or the newest offer. |
| R3-2 | P3 | completed-drift-never-clears | `lib/booking/requests.ts` | A calendar warning on a completed job stayed in the owner digest for good | Accepted. Completion clears it; the block stays. |
| R3-3 | P3 | post-commit-step-throws | `app/kerkesa/[token]/actions.ts` | A saved customer answer was shown as a technical error when the lookup for the owner email failed | Accepted. The lookup runs after the response with its own error handling. |
| R3-4 | P3 | edited-retry-returns-old-data | `app/api/kerkesa/route.ts`, `components/booking/BookingWizard.tsx` | If the first answer is lost and the visitor corrects the phone before resending, the correction is dropped | Deferred. Separate, earlier behaviour outside this change. Suggested: record the differing contact as an event for the owner. |
| R3-5 | P3 | unconfigured-calendar-orphan | `lib/booking/calendar-sync.ts` | A cancellation while the calendar was not connected left its block behind | Accepted. It stays FAILED and is removed once the calendar is connected again. |

Newly accepted P1/P2: 1.

## Round 4 (23 Dec 2026)

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R4-1 | P3 | retry-defeats-retention | `lib/booking/calendar-sync.ts` | Daily retries with the calendar disconnected moved `updatedAt`, so media of a closed request was never deleted (dormant while `MEDIA_RETENTION_DAYS` is unset) | Accepted. An unchanged result is not written again. |
| R4-2 | P3 | stale-event-id | `lib/booking/calendar-sync.ts` | The event id stayed after its block was removed, which could raise a false calendar warning later | Accepted. The id is cleared with the block. |

Newly accepted P1/P2: 0.

## Round 5 (23 Dec 2026)

Both round 4 fixes were reviewed and hold.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R5-1 | P3 | unsaved-event-id-orphan | `lib/booking/calendar-sync.ts` | A block whose id was never saved is left behind if the calendar is then disconnected and the request cancelled before a retry succeeds | Deferred. Confirmed in the code; needs two separate faults and live holds are off. Fix before connecting the calendar: save the deterministic id before calling Google. |

Newly accepted P1/P2: 0. Review stops here: two consecutive clean rounds, and round 5 is the cap.
