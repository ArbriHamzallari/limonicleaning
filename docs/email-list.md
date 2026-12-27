# Email list

The free list by email, the four emails after it, and the owner's notifications. Built as Task 5 of
`prompts/09-premium-funnel.md`. The consent rules follow the direction of Albania's Law 124/2024 and
the Commissioner's 2025 instruction. This is not legal advice: a lawyer should read the privacy text.

## 1. Who gets what

| Person | List (email 1) | Emails 2 to 5 | Broadcasts |
| --- | --- | --- | --- |
| Asks for the list, box not ticked | yes | no | no |
| Asks for the list, box ticked | yes | days 2, 5, 9 and 14 | yes |
| Sends a cleaning request, box ticked on `/oferta` | no | no | yes |
| Sends a cleaning request with an address already on the list | no | stop | yes, if they had ticked the box |
| Unsubscribed | no | no | no |

- The box is never ticked in advance. The exact sentence (`lib/list/consent.ts`), the time and the
  place are stored with the consent (`consentSource`). `source` is where the person first joined.
- An unsubscribed address gets nothing, not even the list, until someone signs up with the box ticked
  again. The sequence then continues with the next email that was not sent.
- Asking again resends the list at most once in 24 hours. The answer on the page is the same for a new,
  existing or unsubscribed address, so the form does not reveal who is on the list.
- Someone who enters another person's address causes one email, with an unsubscribe link in it. If they
  also tick the box, the sequence starts for that person too, and one click stops it. A confirmation
  email before the sequence would prevent this; it is not built, because fewer people would finish.
- On `/oferta` the box appears once an email is written.

## 2. Files

- `components/ListForm.tsx`: the form. `components/home/ListSignup.tsx`: the last homepage section.
- `app/api/lista/route.ts`: sign-up. `app/api/lista/cregjistrim/[token]/route.ts`: one-click
  unsubscribe from the mail program (POST only). `app/cregjistrohu/[token]`: page with one button,
  because mail scanners open links. `app/api/lista/webhook/route.ts`: events from Resend.
- `lib/list/`: `subscribers.ts` (the table), `emails.ts` (texts), `send.ts` (sending), `contacts.ts`
  (Resend contacts), `after.ts` (work after the response), `admin.ts` and `csv.ts` (owner panel).
- `/admin/lista`: totals, sources and ads, CSV, delete a person.

### The pop-up

- `lib/popup-rules.ts`: `shouldOffer(state, now)`, the only place that decides whether the pop-up opens
  by itself. The numbers (35 s, 25%, 50%, 15 s, 21 days) are there and in `tests/popup-rules.test.ts`.
- `lib/popup-memory.ts`: what the browser remembers. `limoni.lista.pare` (this visit, sessionStorage),
  `limoni.lista.jotani` (time of "Jo tani") and `limoni.lista.mbyllur` (signed up or sent a request), both
  localStorage. Flags and one time only, never a name, phone or email. If storage can't be read and
  written, the pop-up does not open by itself.
- `components/ListPopup.tsx`: the yellow bar and the rules, on every page through `app/layout.tsx`.
  `components/ListPopupDialog.tsx`: the `<dialog>`, loaded when the page is idle or the bar is pressed.
- "Jo tani" and "Ma dërgoni në WhatsApp" keep it closed for 21 days. X, Escape and a click outside count
  for this visit only. Sign-up (any form) and a saved request (`/oferta`, `/kerko-oferte`) close it for good.
- Scroll is the distance moved by hand. A `#` link, Back and a restored position do not count
  (`scrollMeter`), and neither does time in a background tab. It also waits while another dialog (the
  phone menu) or a full-screen video is open. Full screen in the iPhone's own video player is not visible
  to the page.
- The yellow bar opens it at any time. The bar is not shown on the two offer forms and private pages.
- The pop-up waits while the consent bar (`components/ConsentBar.tsx`, `docs/measurement.md`) is on the
  page: it looks for an element with `data-consent-bar`.

## 3. Sending

- Email 1 goes out right after the sign-up, for the first 30 lists of a day (`LIST_INSTANT_LIMIT`, UTC
  day). Later ones wait for the daily run. If sending fails or is cut off, the daily run tries again for
  three days. After that the person gets neither the list nor the sequence until they sign up again;
  `/admin/lista` shows how many lists are waiting ("Pa e marrë listën"). Lists sent by the daily run do not count against the 30.
- The daily run is the last part of `/api/cron/kerkesa` (06:00 UTC), so owner emails go first. It sends
  at most 50 emails (`LIST_RUN_LIMIT`) and carries the rest over to the next day.
- A row is claimed in the database before its email is sent, so two runs at once send it once. Without
  an answer from Resend the same email is requested once more with the same idempotency key, which Resend
  never sends twice. After that, an email of the sequence counts as sent, and so does one that Resend
  refuses. The list is tried again the next day, because the person asked for it; a rare duplicate is
  possible.
- When Resend gets too many requests in a second, the request waits a second and is repeated up to twice.
- The run stops when the daily limit is used up, the key is wrong, the rate limit goes on or an email
  cannot be prepared (for example `BOOKING_LINK_SECRET` is missing), and after three emails in a row without an
  answer. The rest waits for the next day.
- Before sending, the run stops the sequence for everyone who has sent a cleaning request since they
  joined, in case that was missed when the request arrived.
- Resend's free plan has 100 emails a day for everything: owner alerts, lists and the sequence. 50 in
  the daily run, 30 immediate lists and 10 alerts about new people leave 10 for the alerts about
  requests.
- The paid plan is needed before ads bring more than about 12 sign-ups a day with the box ticked. Each of
  them gets four more emails, and the daily run sends 50 (50 / 4 = 12.5). Above that the sequence falls
  further behind every day, and no screen shows it. With the paid plan, raise both `LIST_INSTANT_LIMIT`
  (Vercel) and `LIST_RUN_LIMIT` (a constant in `lib/list/send.ts`).
- The owner gets one email at `EMAIL_TO` for each new person on the list, right after the list goes out
  (`notifyOwnerNewSubscriber` in `lib/booking/notify-owner.ts`). It shows the place on the page, the ad
  and whether the box was ticked, never the address. It is not sent when a known address asks again, or
  for people who joined through `/oferta`, where the request has its own alert. After 10 in a UTC day no
  more are sent, and the tenth says so. An alert is not repeated when it
  fails, or when the sign-up itself stops half way and the person tries again; `/admin/lista` counts everyone.
- A full run takes about a minute. Vercel's default limit with Fluid compute is enough; do not turn
  Fluid compute off for the project.

## 4. Unsubscribes, bounces and contacts

Our table decides who gets the list and the sequence. Resend's contacts are used only for Broadcasts.

- Unsubscribing on our side marks the contact in Resend as unsubscribed. If Resend does not answer, the
  daily run retries, unsubscribes first.
- The webhook records unsubscribes made in a Broadcast, permanent bounces, complaints and suppressed
  addresses. Temporary bounces (a full mailbox) change nothing. An event older than a newer consent is
  ignored.
- Changing `BOOKING_LINK_SECRET` breaks older unsubscribe links: the next email to a person gets a new
  link, and the links in the emails before it stop working. Avoid changing it while the list is in use.
- Deleting a person removes the row and the Resend contact. When Resend does not confirm, the page says
  to delete the contact there by hand.
- Logs contain error names only, never an address.

## 5. Setup (owner)

1. Resend, Domains: `limonicleaning.com` is verified; `lista@` needs nothing more to send.
2. Resend, API Keys: `RESEND_API_KEY` needs full access. A sending-only key sends the emails but cannot
   sync contacts.
3. Resend, Segments: create "Lista Limoni" and put its id in `RESEND_LIST_SEGMENT_ID`.
4. Resend, Webhooks: add `https://limonicleaning.com/api/lista/webhook` with the events
   `contact.updated`, `email.bounced`, `email.complained` and `email.suppressed`. Put its signing secret
   in `RESEND_WEBHOOK_SECRET`.
5. Vercel, environment variables: the two above, `LIST_INSTANT_LIMIT` with the paid plan (section 3), and
   `LIST_EMAIL_FROM` if the sender should differ from
   `Limoni Cleaning <lista@limonicleaning.com>`.
6. DNS: a DMARC record exists (`v=DMARC1; p=none`, checked 26 Dec 2026). Nothing to add.
7. Broadcasts: always choose the segment "Lista Limoni" and keep Resend's unsubscribe link in the text.

Test after deployment: sign up from a phone with the box ticked, receive email 1, press unsubscribe in
the mail program, and check `/admin/lista`. The owner's alert arrives at `EMAIL_TO` only for an address that
is not on the list yet.

## 6. Tests

- `tests/list-route.test.ts`, `tests/list-sequence.test.ts`, `tests/list-form.test.ts`,
  `tests/list-csv.test.ts`: routes, signatures, schedule, texts, consent box, export.
- `tests/integration/email-list.test.ts`: the same rules against a local Postgres, with Resend replaced.
