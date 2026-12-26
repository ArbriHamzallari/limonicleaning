# Sales handoff: WhatsApp and phone replies

What to say after someone fills in the form, writes on WhatsApp from the ad, or calls. Built on
the founder's sales playbook (4 Nov 2026), adapted to what the website now promises. These are
**manual** replies, not automation. No messages are sent by the website to customers.

This repository is public. Internal rates beyond the published 300 lekë të reja/m², ad figures
and real customer conversations live in `internal/` (git-ignored), not here.

## Rules that keep the website, ads and chat consistent

- Amounts are always **lekë të reja**. If the customer thinks in old lek, say both once
  (300 lekë të reja = 3.000 lekë të vjetra).
- 300 lekë të reja/m² is the **starting price for deep cleaning of an apartment, house or villa**
  (occupied or empty; Arbri, 23 Dec 2026). Not for offices, hotels, recurring cleaning or
  upholstery. Not a fixed quote, not a ceiling: the total is confirmed in the written offer.
- Everything else is by quote: ask for a video, the m² and the details on WhatsApp.
- Quotes already sent keep the price and inclusions written in them, including those sent at
  the earlier rate with upholstery included.
- Heavy post-construction work is assessed: explain the specific residues before giving a rate.
- Sofas, mattresses, carpets, shop windows and façades are **add-ons with their own quote**,
  also when booked together with a deep clean. Record how many items there are, their sizes,
  materials and condition, and write their price on a separate line of the offer.
- Photos are optional. A call is always enough to start; offer a visit when the condition can't
  be judged remotely. **Never call the visit free** (not confirmed). If a visit has any charge,
  say so before arranging it and only go once the customer agrees. Outside Tirana, agree
  feasibility and transport first.
- The free deliverable is the **plan and written offer** (`docs/assessment-fulfillment-template.md`).
- A form or a WhatsApp message is a request, never a booking. A booking needs **agreed scope,
  total and date**.
- Ask only what is still missing. Don't send the whole sequence at once. If someone says no,
  stop.
- Never promise instant drying, complete stain removal, disinfection of the whole property,
  "100% ekologjik", infant-safe products, insurance, or a reply time. The only guarantee
  is the 24 hour one, worded exactly as in `lib/guarantee.ts`: no refund, nothing wider.

## CLOSER, adapted (internal structure, not a script to recite)

| Step | In practice for Limoni | Example question |
|---|---|---|
| **C**larify | Why now? | "Për kur ju duhet pastrimi?" |
| **L**abel | Repeat their need in their words | "Pra, ju shqetëson më shumë kuzhina dhe banja." |
| **O**verview | What they tried, what went wrong before | "Keni pasur pastrim më parë? Çfarë nuk ju pëlqeu?" |
| **S**ell the outcome | Scope + real photos/video of similar work | "Ja si e pastruam një banjë të ngjashme." |
| **E**xplain concerns | Price, privacy (photos optional), timing, drying, trust | see replies 5, 8, 12 |
| **R**einforce | Written offer, confirmation, preparation note | replies 7 and 11 |

Keep it short: most people want a price range, a date and to know who is coming.

## Saved replies (Albanian)

### 1. First reply, size unknown

> Përshëndetje! Jam Arbri nga Limoni Cleaning. Për apartamente dhe vila, pastrimi me themel nis nga 300 lekë të reja/m². Larja e divanëve, dyshekëve dhe tapeteve shtohet sipas kërkesës, me çmim të veçantë. Totalin e konfirmojmë në ofertën me shkrim. Është apartament apo vilë, sa m² është dhe në cilën zonë ndodhet?

### 1b. It's a house or a villa

> Faleminderit! Edhe për shtëpi dhe vila pastrimi me themel nis nga 300 lekë të reja/m². Totali varet nga gjendja, numri i kateve dhe banjove, dhe shërbimet shtesë, dhe e konfirmojmë në ofertën me shkrim. Sa m² është, sa kate dhe sa banjo ka, dhe në cilën zonë ndodhet?

### 2. First reply, size known (example 100 m²)

> Përshëndetje! Për një apartament 100 m², llogaritja bazë është 30.000 lekë të reja. Është çmim fillestar; totalin e konfirmojmë pasi të sqarojmë gjendjen dhe punët. Në cilën zonë ndodhet apartamenti, dhe a jetohet në të apo është pas punimeve?

### 3. Website form arrived (first contact)

> Përshëndetje [emri], ju shkruan Arbri nga Limoni Cleaning për kërkesën që na dërguat për [shërbimi]. [Nëse e pa: Në faqe patë një çmim fillestar prej [X] lekë të reja.] Që t'ju përgatisim planin dhe ofertën me shkrim, më tregoni vetëm: [pyetja që mungon, p.sh. sa banjo ka banesa?]

### 4. Purpose and date

> E kuptova. Për kur ju duhet pastrimi, dhe cilat pjesë doni t'i trajtojmë me më shumë kujdes?

Follow-ups only if relevant: bathrooms, windows, furnishings, how many sofas/mattresses. After
works: are works finished, is large debris gone, which residues remain.

### 5. Choice of assessment

> Që t'ju japim një total të saktë para rezervimit, mund të na dërgoni disa foto vetëm të zonave që duhen pastruar, pa njerëz apo sende personale. Nëse preferoni pa foto, e sqarojmë me një telefonatë të shkurtër. Cila mënyrë ju përshtatet?

A few photos don't guarantee an accurate total: ask for the missing detail or arrange a visit.

### 6. Customer doesn't want to send photos

> Ju kuptoj, nuk është e nevojshme të na dërgoni foto. Mund të flasim shkurt për punët që ju duhen. Nëse mbetet diçka që duhet parë, caktojmë një vizitë vlerësimi [nëse ka kosto: e cila kushton X lekë të reja] dhe ju japim totalin përpara se të rezervoni. A ju përshtatet një telefonatë sot?

A video call is an option only for people who are comfortable showing (not sending) images.

### 7. Written offer

Use `docs/assessment-fulfillment-template.md`. Never send unfilled placeholders.

### 8. "The price is too high"

> Ju kuptoj. A ju duhet i gjithë pastrimi me themel që përshkruam, apo keni disa zona kryesore? Nëse ju duhet më pak punë, mund t'ju përgatisim një ofertë me më pak përfshirje.

Only if a smaller job is actually viable. No automatic discount, no invented deadline.

### 9. No reply to the offer, about 24 hours later

> Përshëndetje [emri], po ju shkruaj për ofertën e pastrimit. A ju përshtatet ajo që përfshihet, apo doni të sqarojmë diçka te çmimi ose orari?

### 10. Last follow-up, 2–3 days later

> Përshëndetje [emri], a ta lëmë kërkesën për më vonë, apo doni të shohim një datë për pastrimin? Nëse planet kanë ndryshuar, s'ka problem.

Stop after this. For "later", agree a specific reminder date instead of chasing.

### 11. Booking confirmation (only when scope, total and date are agreed)

> E konfirmuam.
> Data: [dita, data, muaji, viti]
> Mbërritja: [ora]
> Adresa: [adresa e konfirmuar]
> Shërbimi: [përmbledhja e punëve të miratuara]
> Totali: [Y] lekë të reja
> Pagesa: [mënyra dhe afati i dakordësuar]
>
> Ju lutem konfirmoni që këto të dhëna janë të sakta. Para ardhjes ju dërgojmë edhe udhëzimet për përgatitjen e banesës.

### 12. Products and drying

> [Vetëm nëse e keni listën e produkteve:] Mund t'ju dërgojmë emrat e produkteve që përdorim. Divanin dhe dyshekët i lajmë me makineri ekstraktimi; koha e tharjes varet nga materiali dhe ajrimi, dhe nuk thahen menjëherë. Nëse ju duhen po atë ditë, e planifikojmë para rezervimit.

### 13. Outside hours

> Faleminderit që na shkruat. Tani jemi jashtë orarit; do t'ju përgjigjemi [dita/ora reale]. Ndërkohë mund të na lini sipërfaqen, zonën dhe nëse banesa jetohet apo është pas punimeve.

Only with real hours (hours are not defined yet; see CLAUDE.md).

### 14. Phone call outline (2–4 minutes)

1. Who you are, why you're calling ("për kërkesën nga faqja").
2. Confirm service, m², zone, occupied or after works (skip what the form already says).
3. Ask what matters most to them; repeat it back.
4. Starting price if deep cleaning; otherwise how the offer is prepared.
5. Ask if a visit is needed; agree the next step and when they'll get the written offer.

## Ndjekja e rezultateve (reconciliation)

The website records requests, not sales. Update each lead by hand (Prisma Studio:
`npx prisma studio` with the production `DATABASE_URL`, or SQL) so that conversion can be
measured honestly.

| Status (`Lead.status`) | Meaning |
|---|---|
| `E_RE` | Form received, nobody has spoken to them yet |
| `KONTAKTUAR` | First real conversation happened |
| `VLERESIM` | Assessment in progress (call, photos or visit arranged) |
| `OFERTE_DERGUAR` | Written plan and offer sent; fill `quotedTotalLek` |
| `FITUAR` | **Booking confirmed**: scope, total and date agreed |
| `PERFUNDUAR` | Cleaning done |
| `PAGUAR` | Paid |
| `NE_PRITJE` | Customer wants a later date; put the reminder date in `statusNote` |
| `HUMBUR` | Lost; put the real reason in `statusNote` (unknown silence stays "pa përgjigje", not "çmimi") |

Fields: `estimateLek` = what the website showed (indicative, never a total); `quotedTotalLek` =
the written offer; `statusNote` = free text for reasons and dates.

WhatsApp leads from ads don't create a row. Keep them in the same stages in the manual tracker
(source, first message time, first real reply, area/service/date, indicative amount,
assessment, offer, follow-up date, stage, outcome reason, confirmed date, completed, paid).

What analytics can and cannot say: GA4 events (`quote_cta_click`, `whatsapp_click`,
`phone_click`, `form_start`, `lead_submitted`, `video_*`, `install_*`) show interest. A
WhatsApp click is not a conversation; a lead is not a booking. Business conversion stays
**unknown** until the statuses above are kept up to date.
