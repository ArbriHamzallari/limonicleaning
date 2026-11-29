# Redesign from the reference video (27 Nov 2026)

Arbri sent a 28-second screen recording of a cleaning-company concept and asked for the whole site in that visual language, in Limoni's colours, with the real services and real photos. Branch `feat/video-redesign`, kept local until Arbri approves it.

Decisions (Arbri, 27 Nov 2026):

- Visuals: a drawn **Tirana** skyline plus real photos. No illustrated people; people come from the team photos.
- The CLAUDE.md design rules stay in force (no numerals, no arrow glyphs, Inter and Barlow Condensed, 18px body, 48px taps, never yellow text on white).

## What carried over from the video and what did not

| Video | Limoni |
|---|---|
| Floating dark nav pill | `components/Header.tsx`, deep green pill, yellow "Rezervoni pastrimin" |
| Eyebrow chip above headings | `components/Eyebrow.tsx`, sentence case, leaf icon, `onDark` variant |
| Illustrated city | `components/Skyline.tsx`, Tirana landmarks (see below) |
| Navy band with blue cards | `components/DarkBand.tsx` with green cards, skyline silhouette along the bottom |
| Square icon tiles in steps | `components/IconTile.tsx` with the stroke icons in `components/icons.tsx` |
| Service cards on tinted panels | `components/FeatureCard.tsx`, real photo, whole card is one link |
| Dark rounded CTA banner | the top of `components/booking/BookingSection.tsx` (`LemonDots` pattern), still the page's only `#rezervo` |
| Stars, "92%" bubbles, "guaranteed best" | **Not carried over.** Those claims would be fabricated. Proof comes from before/after photos and the two confirmed stats (50+ prona, 10+ vjet përvojë e ekipit). |
| Horizontal testimonial scroller | Added 27 Nov 2026 as `components/ReviewsCarousel.tsx`: real reviews from `lib/reviews.ts` only (each with an `approved` date; six Google reviews since 27 Nov 2026), moved by the visitor, no autoplay, no stars, no counts, no dates; each card as tall as its text. It renders nothing while the list is empty. See the carousel exception in CLAUDE.md. |
| Faded 01 to 05 numerals | Not carried over (design rule). |

## Skyline

Flat SVG in four greens with warm windows, decorative (`aria-hidden`), inline, static. Landmarks: Kulla e Sahatit, Xhamia e Et'hem Beut, Muzeu Historik Kombëtar with the mosaic, Piramida e Tiranës, Xhamia e Namazgjasë, the painted apartment blocks, Mali i Dajtit behind. Variants: `hero-left` and `hero-right` (homepage hero), `band` (rooftops under every page hero), `silhouette` (bottom edge of `DarkBand`).

Open with Arbri: whether to keep both mosques or swap one for the Orthodox cathedral.

## Where each primitive is used

- `PageHero` (`components/PageHero.tsx`): `/sherbime`, `/puna-jone`, `/rreth-nesh`, `/faq`, `/kontakt`, `/kerko-oferte`. `compact` drops the skyline band so the form on `/kerko-oferte` starts near the top. `HeroJumpLinks` renders in-page pill links.
- `ServicePageView` (`components/ServicePage.tsx`) and `ResidentialDeepCleaningLanding.tsx` have their own hero with the same wash and skyline band. `PracticalInfo` is the page's `DarkBand`.
- `SectionHeading.tsx` and `ServiceList.tsx` were removed (no callers left).

## New visible strings

All in Albanian, "ju" form, no em dashes. Everything else is existing copy from `lib/*`, moved, not rewritten.

Eyebrow labels: Pastrim profesional në Tiranë, Shërbimet tona, Për biznesin, Si funksionon, Pse Limoni, Puna jonë, Pyetje, Shërbime të tjera, Si punojmë, Para ofertës, Në paketë, Vlerësimi, Çmimi, Si të zgjidhni, Krahasim, Shërbimet, Ekipi, Kontakt, Kërko ofertë, Limoni Cleaning.

Headings and labels:

- Homepage: "Katër hapa deri te dita e pastrimit", "Çfarë merrni nga ne", stat labels "prona të pastruara" (50+) and "përvojë e ekipit" (10+ vjet).
- `/puna-jone` intro: "Foto dhe video nga punët tona në Tiranë."
- `/kontakt` h1: "Na kontaktoni" (was "Kontakt").

## Reversed from prompt 04

The editorial redesign avoided pills, icon tiles and card grids. This redesign brings them back on purpose because the reference video is built on them. Arbri confirms this when he reviews the branch.
