# Plan pastrimi dhe ofertë me shkrim: shablloni

The website promises: **"Plan pastrimi dhe ofertë me shkrim, pa pagesë."** This file is how
Arbri fulfils that promise by hand, after the assessment (phone call, optional photos or a
visit). The website never says the plan is generated automatically, so it must be sent by a
person, with real values. Never send a plan with an unfilled `[…]`.

How to use: copy the Albanian block below into WhatsApp (or email), fill every line that applies,
delete lines that don't apply. Keep the indicative amount and the confirmed total separate.

---

## Before you write it: checklist

- [ ] Service is clear: pastrim me themel / gjeneral / pas ndërtimit / divane / vila / biznes.
- [ ] Property basics known: m², rooms, bathrooms, floors; occupied, empty or after works.
- [ ] Zone known. Outside Tirana: travel feasibility and any transport cost decided **before** the offer.
- [ ] Property type: apartment, house or villa. All three use the 300 starting price for deep cleaning.
- [ ] Upholstery counted: how many sofas/corners, armchairs, mattresses (sizes), material, stains.
      Upholstery is an add-on with its own price: list and price each item.
- [ ] After works: are works finished? Large debris removed? Which residues (dust, glue, paint, cement)?
- [ ] What the customer cares about most (their words: "kuzhina", "banja", "xhamat"…).
- [ ] Anything that changes the price compared with the indicative amount, and why.
- [ ] Realistic duration, only if you actually know it.
- [ ] Real available dates (never invent availability).
- [ ] If a visit was needed and has a cost, it was stated and agreed before the visit.

## Albanian template (send to the customer)

```
Përshëndetje [emri], ja plani i pastrimit dhe oferta për [banesën / ambientin] tuaj.

PRONA
• [X] m², [N] dhoma, [N] banjo, kati [N]
• Gjendja: [banesë ku jetohet / bosh / pas punimeve]
• Zona: [zona]

ÇFARË JU DUHET
• [me fjalët e klientit: p.sh. "kuzhina dhe banja kanë më shumë nevojë"]

PUNËT QË PËRFSHIHEN
• Kuzhina: [banakët, dollapët nga brenda, furra, frigoriferi…]
• Banja: [pllakat, dushi, lavamani, tualeti, pasqyrat…]
• Dhomat: [dyshemetë, mobiliet, dyert, kornizat, bazamentet…]
• Xhamat dhe kornizat: [cilat]
• Pajisjet dhe solucionet i sjellim ne.

SHËRBIME SHTESË, ME ÇMIM TË VEÇANTË   ← hiqeni pjesën nëse nuk ka
• [p.sh. 1 divan 3-vendësh me pëlhurë, gjendje mesatare; 2 dyshekë dopio 160×200; 1 dyshek tek 90×200]

NUK PËRFSHIHEN
• [p.sh. larja dhe hekurosja e rrobave, largimi i mbetjeve të ndërtimit, lyerja e mureve]
• [çdo gjë tjetër që sqaruam se nuk e bëjmë]

ÇMIMI
• Çmimi fillestar që ju dhamë: [X] m² × 300 = [Y] lekë të reja   ← vetëm pastrim me themel (apartament, shtëpi, vilë)
• Shërbime shtesë: [p.sh. 1 divan, 2 dyshekë] = [S] lekë të reja   ← hiqeni rreshtin nëse nuk ka
• Totali i konfirmuar: [Z] lekë të reja
• Pse ndryshon (nëse ndryshon): [p.sh. mbetje pas punimeve në dysheme dhe xhama / 1 kënd shtesë]
• Transporti: [përfshihet / X lekë të reja / nuk aplikohet]

KOHA
• Kohëzgjatja e parashikuar: [interval realist, vetëm nëse e dimë]
• Tharja e divanit dhe e dyshekëve: varet nga materiali dhe ajrimi; nuk thahen menjëherë.
  [Nëse ju duhen po atë ditë, e planifikojmë kështu: …]

PËRGATITJA
• Largoni nga sipërfaqet sendet personale dhe të vlefshme.
• Na tregoni për sende të brishta ose zona ku nuk duhet të prekim.
• [Pas punimeve: mbetjet e mëdha të jenë larguar para se të vijmë.]

HAPI TJETËR
Kjo ofertë nuk ju detyron të rezervoni. Nëse ju përshtatet, kemi të lirë
[data/orari A] ose [data/orari B]. Cili ju përshtatet?
```

## Rules

- The starting price (300 lekë të reja/m²) applies **only** to deep cleaning of an occupied or
  empty apartment, house or villa. Never write it for offices, hotels, recurring cleaning or
  upholstery.
- Offers already sent keep the price and inclusions written in them.
- Don't add preparation requirements that aren't confirmed (e.g. water/electricity on site is
  still an open question for Arbri).
- After works, state the reason for any higher rate with the specific residues you saw.
- The confirmed total includes everything (transport too). No surcharge on arrival.
- Sofas, mattresses and carpets are **add-ons**, priced on their own line. List the quantities,
  sizes and materials so both sides know what the price covers.
- No promises about instant drying, complete stain removal, disinfection, "100% ekologjik",
  insurance or response times. Never describe the visit as free.
- The only guarantee is the 24 hour one, worded exactly as in `lib/guarantee.ts`. No refund and
  nothing wider.
- Only real dates. A booking exists only when scope, total and date are all agreed (see
  `docs/sales-handoff.md`, "Konfirmimi i rezervimit").
- After sending: set the lead's status to `OFERTE_DERGUAR` and fill `quotedTotalLek`
  (see `docs/sales-handoff.md`, "Ndjekja e rezultateve").
