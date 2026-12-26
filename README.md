# Limoni Cleaning

Lead-first marketing website for Limoni Cleaning (Tirana, Albania). See `CLAUDE.md` for the
project brief, rules and business facts, and `SITE_OVERVIEW.md` for how the code fits together.

## Stack

Next.js 16 (App Router, TypeScript) · Tailwind CSS v4 · Prisma + Postgres · Resend (email) ·
WhatsApp Cloud API (optional owner alerts) · Zod.

## Local setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Database.** Any Postgres works (Vercel Postgres, Supabase, or a local one). The app only
   needs a `postgresql://` connection string.

3. **Environment variables.** Copy `.env.example` to `.env` (Prisma CLI) and `.env.local`
   (Next.js) and fill in:
   - `DATABASE_URL` (and `DATABASE_URL_UNPOOLED`, same value locally): Postgres connection strings.
   - `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TO`: lead notification emails. `EMAIL_FROM` must be
     on a domain verified in Resend. Without them, leads are still saved and a skip line is
     logged.
   - `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `OWNER_WHATSAPP`,
     `WHATSAPP_TEMPLATE_NEW_LEAD`: optional owner alert on WhatsApp (see comments in
     `.env.example` and `lib/notify.ts`).
   - `NEXT_PUBLIC_SITE_URL`: canonical URLs, sitemap, OG tags, JSON-LD.
   - `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_META_PIXEL_ID`: optional. Each loads only after
     "Pranoj" in the consent bar. Unset means no script at all (`docs/measurement.md`).

4. **Run migrations**

   ```bash
   npx prisma migrate dev
   ```

5. **Start the dev server**

   ```bash
   npm run dev
   ```

## Testing the lead form locally

- Submit the form on `/oferta` (and the long one on `/kerko-oferte`). Wait at least 3 seconds after the
  page loads; faster submissions are treated as bots.
- Check the `service_requests` table (`ServiceRequest`) with `npx prisma studio`. The phone is stored in E.164
  (`068 900 7252` → `+355689007252`).
- Without email/WhatsApp keys the request is still saved, and its `notifyStatus` column says
  `email:skipped; whatsapp:skipped`.

## Project structure

- `app/`: routes. Service pages are five-line files rendering `components/ServicePage.tsx`.
- `app/api/kerkesa`: the form endpoint (validation, spam checks, save, notify). `app/api/lead` is the
  older one, kept without a caller.
- `components/`: shared UI (`Button`, `WhatsAppButton`, `PhoneButton`, `LeadActions`,
  `LeadForm`, `ServicePage`, `ServiceCard`, `ServiceGrid`, `Section`, `SectionHeading`, `Photo`,
  `Header`, `Footer`, `MobileStickyCta`, …).
- `lib/`: service data, site copy, photos, WhatsApp messages, phone normalisation, validation,
  rate limiting, notifications, SEO helpers, business facts.
- `prisma/schema.prisma`: `Lead` (in use); `Booking` and `ContactMessage` kept for history.

## Deploy

Full step-by-step (GitHub, Vercel, Hostinger DNS, Resend) is in `DEPLOY.md`.

Target is Vercel. `vercel.json` sets the build command to `npm run vercel-build`, which runs
`prisma migrate deploy` before `next build` on every Vercel build (Production and Preview; see
the warning in `DEPLOY.md`). `npm test` runs the unit and API tests.
