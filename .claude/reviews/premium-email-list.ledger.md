# Review ledger: premium-email-list

Branch `feat/premium-email-list`, base `5c85192` (prompt 09, Task 5).
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class. P3 never triggers a round.

## Round 1 (26 Dec 2026), full working tree

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R1-1 | P2 | contact-sync-race | `lib/list/contacts.ts` | An unsubscribe during a sync could leave the Resend contact subscribed | Fixed: the newest state is sent again until nothing changed in between; a person deleted meanwhile is removed there too. |
| R1-2 | P2 | outage-burns-step | `lib/list/send.ts` | A Resend outage marked a whole run of sequence emails as sent | Fixed: one retry with the same key; the run stops after three emails without an answer. |
| R1-3 | P2 | unverified-address-consent | `app/api/lista/route.ts` | A stranger can start the sequence for another address by ticking the box | No code change: the spec chose sign-up without a confirmation email. Documented and reported to the owner. |
| R1-4 | P2 | shared-quota-exhaustion | `lib/list/send.ts` | Sign-ups could use up the daily email limit that owner alerts share | Fixed: 30 immediate lists a day (`LIST_INSTANT_LIMIT`), the rest in the daily run. |
| R1-5 | P3 | lost-list-on-crash | `lib/list/send.ts` | A process that ended between claim and send lost the list | Fixed: the request stays on the row until the email is sent. |
| R1-6 | P3 | request-note-not-retried | `lib/list/after.ts` | A request missed by `noteRequest` never stopped the sequence | Fixed: the daily run checks the requests first. |
| R1-7 | P3 | secret-rotation-breaks-links | `lib/list/send.ts` | Changing `BOOKING_LINK_SECRET` breaks older unsubscribe links | Documented. |
| R1-8 | P3 | refused-forever | `lib/list/send.ts` | A refused sequence email was tried every day without end | Fixed: it is dropped and the sequence moves on. |
| R1-9 | P3 | test-gaps | `tests/` | No test of equal answers for new and known addresses, or of a refused email | Fixed: both added. |
| R1-10 | P3 | consent-dropped-silently | `components/offer/OfferFlow.tsx` | The box could be ticked without an email and was then ignored | Fixed: it appears once an email is written. |
| R1-11 | P3 | privacy-text-accuracy | `app/privatesia/page.tsx`, `lib/list/emails.ts` | "One click" and "only the address is kept" were not exact | Fixed. |
| R1-12 | P3 | delete-without-confirm | `app/admin/lista/page.tsx` | Deleting a person has no confirmation step | Declined: the full address has to be typed. |
| R1-13 | P3 | stale-project-brief | `CLAUDE.md` | The brief does not describe the email list | Not edited in this task; reported to the owner. |

## Round 2 (26 Dec 2026), full working tree

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R2-1 | P2 | instant-limit-miscount | `lib/list/send.ts` | Lists of the daily run used up that day's 30 immediate lists | Fixed: only immediate sends are counted (`listInstantAt`). |
| R2-2 | P2 | rate-limit-as-quota | `lib/list/resend.ts` | A per-second rate limit was treated like a used-up daily quota | Fixed: wait and repeat up to twice, for emails and contacts; stop only when it goes on. |
| R2-3 | P3 | consent-evidence | `lib/list/subscribers.ts` | The place of consent was not stored for someone already on the list | Fixed: `consentSource`, also in the CSV. |
| R2-4 | P3 | coupled-failure | `lib/booking/maintenance.ts` | A failed email run also skipped the contact sync | Fixed: separate error handling. |
| R2-5 | P3 | local-error-as-unknown | `lib/list/send.ts` | An error before the request counted as "maybe sent" | Fixed: the email is prepared first; a failure there stops the run and keeps the email. |

## Round 3 (26 Dec 2026), full working tree

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R3-1 | P3 | lost-follow-up | `lib/list/send.ts` | A list dropped after three days also loses the sequence, and nothing reports it | Fixed: `/admin/lista` counts lists that did not go out; the consequence is documented. |

Arbri chose to commit after round 3 (26 Dec 2026). Round 4 was not run; the fix of R3-1 was not reviewed.
