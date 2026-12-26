# Review ledger: premium-popup

Branch `claude/premium-popup-4e7eff`, base `cecaf3d` (prompt 09, Task 6).
Reviewer: Opus substitute (Codex is not installed), not model-diverse.
Stop rule: two consecutive rounds with zero newly accepted P1/P2, or round 5, or a third accepted finding of one class. P3 never triggers a round.

## Round 1 (26 Dec 2026), full working tree

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R1-1 | P2 | hash-jump-counts-as-scroll | `components/ListPopup.tsx` | A `#` link ("Çmimi" in the header) counted as scrolling half the page | Fixed: `scrollMeter` counts only distance moved by hand; tests added. |
| R1-2 | P3 | privacy-copy-inaccurate | `app/privatesia/page.tsx` | The text did not say that one of the three notes ends with the tab | Fixed. |
| R1-3 | P3 | later-button-below-fold | `components/ListPopupDialog.tsx` | "Jo tani" was below the edge of the sheet on phones | Fixed: the row is pinned to the bottom of the sheet and the form is tighter. On screens around 550px high the send button is partly covered until a small scroll. |
| R1-4 | P3 | stale-sent-state | `components/ListPopupDialog.tsx`, `components/ListForm.tsx` | "Kthehuni te formulari" did not bring the second row back | Fixed: `onSentChange`; focus goes to the field. |
| R1-5 | P3 | same-page-link-does-nothing | `components/ListPopupDialog.tsx` | "Privatësia" on `/privatesia` left the dialog open | Fixed: an internal link closes it. |
| R1-6 | P3 | hidden-time-counts | `components/ListPopup.tsx` | Time in a background tab counted | Fixed: visible time only. |
| R1-7 | P3 | safe-area-landscape | `components/ListPopupDialog.tsx` | Content could sit under the notch in landscape | Fixed. |
| R1-8 | P3 | fullscreen-interrupt | `components/ListPopup.tsx` | It could open over a full-screen video | Fixed with `document.fullscreenElement`. The iPhone's own video player does not report full screen to the page. |
| R1-9 | P3 | open-after-navigation | `components/ListPopup.tsx` | A slow load after pressing the bar could open it on the offer form | Fixed: the path is checked again. |
| R1-10 | P3 | storage-churn | `components/ListPopup.tsx` | Storage was written to and read every second | Fixed: asked once, when everything else agrees. |
| R1-11 | P3 | test-gap | `tests/popup-rules.test.ts` | Nothing tied the consent bar and the layout to the rules | Fixed: two tests. |
| R1-12 | P3 | stale-project-brief | `CLAUDE.md` | The brief still calls the pop-up and the yellow bar future work | Not edited in this task; reported to the owner. |

## Round 2 (26 Dec 2026), full working tree

No P0, P1 or P2.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R2-1 | P3 | privacy-copy-ambiguous | `app/privatesia/page.tsx` | "E para, dy të tjerat" could be read as the offer answers | Fixed: each part is named. |
| R2-2 | P3 | programmatic-scroll-counted | `components/ListPopup.tsx` | The logo pressed on the homepage scrolls to the top and counted as scroll by hand | Fixed: every internal link restarts the measurement. |
| R2-3 | P3 | page-behind-scrolls | `components/ListPopupDialog.tsx` | The comment said the page behind is left alone, but it can scroll | Comment corrected. No scroll lock: it would remove the scrollbar and shift the layout. |
| R2-4 | P3 | whatsapp-fallback-not-remembered | `components/ListForm.tsx` | WhatsApp in the failure message did not wait 21 days | Fixed: `onWhatsApp`. |

## Round 3 (26 Dec 2026), branch `cecaf3d...34924d4`, approved by the owner

No P0, P1 or P2.

| ID | Sev | Class | File | Title | Decision |
|---|---|---|---|---|---|
| R3-1 | P3 | opens-over-in-flight-signup | `components/ListPopup.tsx` | The pop-up could open over the list form in the page while it was being sent or held a half-typed address without focus | Reproduced, fixed in `3789304`: `data-list-form-busy`. |
| R3-2 | P3 | hero-height-ignores-top-bar | `components/PageParts.tsx` | The photo hero ran 40 to 52px below the first screen under the new yellow bar | Reproduced, fixed in `3789304`: 132px instead of 80px. Where the text itself is taller than the window it still runs over. |

State: closed. Rounds 2 and 3 in a row have no P1 or P2, which meets the stop rule. The fixes of round 3 are P3 only, tested and not reviewed again.
