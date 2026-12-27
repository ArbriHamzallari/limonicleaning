# Measurement

What the site measures, when, and how to read it. Code: `lib/consent.ts`, `lib/analytics.ts`,
`components/Analytics.tsx`, `components/ConsentBar.tsx`, `lib/admin/sources.ts`.

## Consent

The first public page asks "Pranoj" or "Refuzoj". Nothing from Google or Meta loads before "Pranoj",
and nothing loads after "Refuzoj". The site works the same either way. The answer is one word in the
browser (`limoni.matja`: `po` or `jo`) and can be changed on `/privatesia`. A later "Refuzoj" stops the
measurement in the open page and removes the cookies of both services. Where the browser blocks
storage (Instagram's in-app browser can), the answer holds until the page is closed.

The bar shows only when at least one of the two IDs is set.

## Settings

| Variable (Vercel, Production only) | What it is |
|---|---|
| `GA_MEASUREMENT_ID` | Google Analytics 4, `G-` and letters or digits |
| `META_PIXEL_ID` | Meta Pixel (dataset), digits only |

Both are public, and both are read when the site is built: redeploy after changing them. The names
have no `NEXT_PUBLIC_` prefix, so `next.config.ts` (`env`) passes them to the browser. Leave them out
of Preview, so that test visits are not counted. A Meta access token is a secret and never goes into
that `env` block or into a `NEXT_PUBLIC_` variable.

In the two accounts, once:

- Meta Events Manager, dataset settings: "Automatic advanced matching" stays off. The site sends no
  customer data, and this switch would let Meta read the form fields by itself.
- GA4, Admin, Data streams, Enhanced measurement: turn "Form interactions" off. It sends its own
  `form_start`, which would mix with ours.
- GA4, DebugView: open `/oferta` once and answer two questions. Only one `page_view` should show. If
  each question adds one, turn off "Page changes based on browser history events" and tell the
  developer, because page views between pages then have to be sent by the site.

## Private pages

Nothing is measured on `/kerkesa`, `/flete-pune`, `/cregjistrohu` and `/admin`, nor in a page that was
opened on one of them. Their addresses carry private links. Public pages open them only with a full
page load. When the Back button would bring one into a page that is already measured, both scripts are
stopped first and the page reloads without them. `tests/private-navigation.test.ts` and
`tests/analytics.test.ts` guard this.

## Events

No event carries a name, phone, email, zone, date, answer or free text. Google and Meta do receive the
address of each public page, and a link from a service page to the form names that service in it
(`?sherbimi=zyra`). It says which page the visitor came from, not what they answered. Events before "Pranoj" are not
sent later, with one exception: a service page still counts its own `service_view` when "Pranoj" is
given on it, because an ad often lands there first.

| Google Analytics | When | Parameters |
|---|---|---|
| `offer_start` | the first event of an offer in this tab, on an answer or on sending | none |
| `offer_step` | a question is answered for the first time | `step` (its number) |
| `lead_submitted` | a request is saved, once per request | `placement` (`oferta` or `booking`) |
| `lead_failed` | the long form could not be saved | `reason`, `placement` |
| `list_offer_view` | the free-list pop-up opens | none |
| `list_signup` | an address is saved for the list | `placement` (`popup` or `footer`) |
| `calculator_use` | the price calculator is used, once per page | none |
| `form_start` | the first step of the long form is passed; not sent when the link already chose the service | `placement` |
| `service_view` | a service page is opened | `service` |
| `quote_cta_click`, `whatsapp_click`, `phone_click` | a button is pressed | `service`, `placement` |
| `video_*`, `install_*` | founder video, Home Screen shortcut | `placement`, `percent`, `mode` |

| Meta Pixel | When |
|---|---|
| `PageView` | each public page |
| `Lead` | a **qualified** request is saved |
| `OfferRequestOther` (custom) | any other request is saved, all of `/kerko-oferte` included |
| `CompleteRegistration` | an address is saved for the list |

**Qualified** means the person wants the cleaning as soon as possible or this month, and the home is in
Tirana, Kamza or Durrës (`isQualified` in `lib/offer/questions.ts`). It decides only which event Meta
gets, so the ads look for people who want a cleaning soon. Every request is saved, reaches the owner's
email and gets the same confirmation page. The long form does not ask about timing, so its requests are
never counted as qualified.

## Links in the ads

URL parameters of each ad in Ads Manager:

```
utm_source=meta&utm_campaign={{campaign.name}}&utm_content={{ad.name}}
```

Campaign and ad names may use only letters, digits, `-`, `_` and `.`, up to 60 characters and not only
digits. Any other value is dropped, and the request then shows under "Pa emër reklame" in
`/admin/burimet`, together with every request that did not come from an ad.

## Results per ad

`/admin/burimet` shows one row per ad for the last 7, 30 or 90 days: requests, qualified requests,
confirmed and completed jobs, and list sign-ups. It reads the database, so it also counts people who
pressed "Refuzoj". Trust it over Google and Meta, which see only the visitors who agreed.

A sign-up counts on the day the address was first saved. Someone whose address was first saved with an
offer request, and who asks for the list later, is not counted as a sign-up.

## Rates to follow

| Rate | Formula (Google Analytics) |
|---|---|
| Visits that start the offer | `offer_start` / visits |
| Started offers that are sent | `lead_submitted` with `placement` = `oferta` / `offer_start` |
| Pop-ups that bring an address | `list_signup` with `placement` = `popup` / `list_offer_view` |
