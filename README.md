# Dentora

A responsive dental clinic appointment booking app. Patients book, reschedule and track visits from their phone. The doctor approves requests, manages the calendar and records visit notes from a desktop workspace.

> **Portfolio concept.** "Dentora Dental Clinic", Dr. Alyssa Reyes, the patients and the testimonials are all fictional. Phase 1 runs entirely on mock data in the browser.

- **Live demo:** https://dentora-jet.vercel.app
- **Source:** https://github.com/jemxi/dentora

## Demo accounts

No sign-up is needed. Open the [login page](https://dentora-jet.vercel.app/login) and use the **Demo login** panel:

- **Continue as Patient** signs in as Maria Clara Santos and opens the patient dashboard, where you can book, reschedule and cancel visits.
- **Continue as Doctor** signs in as Dr. Alyssa Reyes and opens the doctor workspace, where you can approve requests, manage the calendar, set availability and record visit notes.

You can also sign in with email and password (all accounts use `demo1234`):

| Role    | Account                   | Email                           |
| ------- | ------------------------- | ------------------------------- |
| Doctor  | Dr. Alyssa Reyes          | `alyssa.reyes@dentora.example`  |
| Patient | Maria Clara Santos        | `maria.santos@example.com`      |
| Patient | Joshua Dela Cruz (braces) | `joshua.delacruz@example.com`   |
| Patient | Andrea Villanueva         | `andrea.villanueva@example.com` |

Demo data lives in your browser's localStorage, so every visitor gets their own copy and nothing you do affects anyone else. To try both roles, book as the patient, sign out, then approve as the doctor. Use **Reset demo data** in the account menu to restore the sample appointments.

## Screenshots

> Placeholder. Add images to `docs/screenshots/` and link them here.

| Landing       | Booking wizard | Doctor calendar |
| ------------- | -------------- | --------------- |
| _landing.png_ | _booking.png_  | _calendar.png_  |

## Features

### Patients (mobile-first, bottom navigation)

- **Dashboard** with the doctor's live clinic status, next appointment card and a quick Book button
- **4-step booking wizard** (Service → Date → Time → Review & Confirm) that only offers real open slots
- **Appointments** with Upcoming and History tabs, plus Reschedule and Cancel (with a confirmation dialog)
- **Profile** for name, phone, email and notes for the clinic
- A warning banner on the booking page when the doctor is Out or On Leave

### Doctor (desktop-first sidebar, usable on tablet and mobile)

- **Dashboard** with today's schedule, quick stats, pending request count and an In Clinic / Out / On Leave toggle
- **Requests** for pending bookings, with Approve, Reschedule and Decline
- **Appointments** as a day view, week view or filterable list, with Done (plus visit notes), No-show, Cancel and **Set next appointment**
- **Patients**, searchable, with a profile and full visit history for each
- **Availability**: a weekly schedule editor (days, hours, slot length) and blocked dates with reasons
- **Services**: add, edit and disable services (name, duration, price range)

### Domain rules

- Status flow: `pending → approved → done`, with `cancelled` and `no_show` as other outcomes. Records are never deleted.
- **No double booking.** Slot overlap takes service duration into account, and the data layer checks again on every write.
- Bookings must fall within the doctor's hours and cannot land on blocked dates or past times.
- Past `pending` or `approved` visits show a **Needs update** badge on the doctor side.
- Rescheduling stores the previous start time in `rescheduled_from`.
- All dates and times are handled in **Asia/Manila**.

### Quality

- Accessible: labelled fields, visible focus rings, AA contrast, keyboard navigation, ARIA on tabs, dialogs, radio groups and live regions
- Loading skeletons, empty states and toast feedback for every action
- PWA manifest, favicons, Open Graph image, and per-page titles and descriptions

## Tech stack

| Area      | Choice                                                                |
| --------- | --------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Cache Components, Turbopack), React 19        |
| Language  | TypeScript (strict)                                                   |
| Styling   | Tailwind CSS v4, shadcn/ui (Radix), lucide-react, Plus Jakarta Sans   |
| Forms     | react-hook-form + zod                                                 |
| Dates     | date-fns + @date-fns/tz                                               |
| Data      | Typed repository layer (mock implementation in localStorage, Phase 1) |
| Phase 2   | Supabase Auth + Postgres + Row Level Security                         |

## Getting started

Requirements: Node.js 20.9 or later, and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and sign in with the [demo accounts](#demo-accounts). Seed appointments are generated relative to today, so the demo always has upcoming visits, history and a "Needs update" example.

### Scripts

| Script                 | What it does                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`          | Start the dev server                                                                 |
| `npm run build`        | Production build                                                                     |
| `npm start`            | Serve the production build                                                           |
| `npm run lint`         | ESLint                                                                               |
| `npm run typecheck`    | TypeScript, no emit                                                                  |
| `npm run format`       | Prettier (with the Tailwind class sorter)                                            |
| `npm run format:check` | Check formatting                                                                     |
| `npm run icons`        | Regenerate favicons, PWA icons and the OG image from `public/brand/dentora-icon.png` |

## Environment variables

Phase 1 needs **no** environment variables. See `.env.example`:

| Variable                        | Phase | Purpose                                                                                             |
| ------------------------------- | ----- | --------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | 1     | Optional. Canonical and Open Graph base URL. Falls back to Vercel's production URL, then localhost. |
| `NEXT_PUBLIC_SUPABASE_URL`      | 2     | Supabase project URL (unused in Phase 1)                                                            |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 2     | Supabase anon key (unused in Phase 1)                                                               |

## Project structure

```
app/
  (auth)/login, (auth)/signup   Public auth pages with a demo login panel
  patient/                      Dashboard, book, appointments, profile
  doctor/                       Dashboard, requests, appointments, patients/[id], availability, services
  manifest.ts, robots.ts, sitemap.ts
components/
  ui/          shadcn/ui primitives (restyled to the Dentora tokens)
  brand/       Logo (full, icon-only, light variant)
  layout/      Site header/footer, user menu, skeletons
  landing/     Landing page sections
  auth/        Auth provider, role guard, login/signup forms
  patient/     Patient shell, booking wizard, appointment cards
  doctor/      Doctor shell, calendar, dialogs, editors
  shared/      Status badges, clinic status, date/time pickers, dialogs
lib/
  data/        Repository interfaces, mock implementation, seed, query hook
  auth/        Auth client interface + mock implementation
  utils/       Time zone helpers, scheduling rules, formatting
  validation.ts  zod schemas
hooks/         useNow (ticking clock for live "Needs update" state)
types/         Domain types
supabase/      schema.sql (tables, RLS, seed) for Phase 2
proxy.ts       Role-based route protection (Next.js 16 "proxy", formerly middleware)
```

### Data layer

Every read and write goes through `DataRepository` (`lib/data/types.ts`). The UI imports only `data` from `lib/data` and `auth` from `lib/auth`. The Phase 1 implementation (`lib/data/mock`) persists to `localStorage`, adds a small artificial latency to exercise loading states, and syncs across tabs. The scheduling rules live in `lib/utils/scheduling.ts` and are shared by the UI (to show open slots) and the repository (to reject invalid writes).

Swapping to Supabase means adding `lib/data/supabase` and `lib/auth/supabase` that implement the same interfaces, then changing the two exports. No component changes.

### Auth (Phase 1)

Mock auth keeps the session in `localStorage` and mirrors the role into a `dentora_role` cookie. `proxy.ts` uses the cookie for optimistic role redirects, and a client `RoleGuard` in each layout enforces it. **This is not secure.** It exists only to demo the flows until Supabase Auth replaces it.

## Design system

| Token     | Value     | Use                                                                                        |
| --------- | --------- | ------------------------------------------------------------------------------------------ |
| Teal      | `#0F9D8F` | Brand, accents, focus rings (a darker `#0B7F74` is used for white-text buttons to meet AA) |
| Navy      | `#12263A` | Text                                                                                       |
| Mint      | `#8EE3CF` | Accent surfaces                                                                            |
| Off-white | `#F7FBFA` | Background                                                                                 |
| Coral     | `#FF7A66` | Alerts and the occasional CTA (`#B53A28` for coral text)                                   |

Tokens are defined as CSS variables and Tailwind theme colors in `app/globals.css`. Cards use `rounded-2xl` with soft shadows.

## Deploy

The app deploys to Vercel as is. It needs no environment variables and runs on the mock data layer.

1. Push the repository to GitHub, GitLab or Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected defaults: Framework **Next.js**, build command `npm run build`, install command `npm install`.
4. Optional: set `NEXT_PUBLIC_SITE_URL` to your custom domain for canonical and Open Graph URLs.
5. Click **Deploy**. Every push to the default branch redeploys, and pull requests get preview URLs.

Or from the CLI:

```bash
npm i -g vercel
vercel        # preview deployment
vercel --prod # production deployment
```

Mock data lives in each visitor's browser, so every visitor gets their own sandbox.

## Phase 2 plan

1. **Supabase project.** Run `supabase/schema.sql`. It creates the tables, enums, the double-booking exclusion constraint, the `get_busy_slots` RPC (so patients can see taken times without reading others' data), the signup trigger, and RLS policies:
   - Patients read and write only their own appointments (and can only create pending bookings or cancel/reschedule)
   - Doctors read and write everything
   - Everyone can read services, availability, blocked dates and clinic status
2. **Supabase Auth.** Implement `AuthClient` with `@supabase/ssr` (email/password, magic link). Replace the role cookie check in `proxy.ts` with a session refresh and role lookup. Doctor accounts are promoted with SQL.
3. **Supabase repository.** Implement `DataRepository` with typed queries (`supabase gen types typescript`). Call `notifyDataChanged()` after writes, or subscribe to Realtime on `appointments` and `clinic_status` for live updates.
4. **Server rendering.** Move public reads (services, clinic status) to Server Components with `use cache` and tag-based revalidation.
5. **Email reminders.** A Supabase Edge Function on a cron schedule (or Vercel Cron), using Resend, for booking confirmations, approvals, and reminders 24 hours ahead. Optional SMS through a PH gateway.
6. **Deploy to Vercel** with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set per environment, plus a separate Supabase project for previews.
7. **Testing.** Unit tests for `lib/utils/scheduling.ts`, and Playwright end-to-end tests for the booking → approval → done flow.
