# Us, Apart — Long-Distance Companion

A shared, two-person app for tracking the countdown to your next reunion, navigating the time zones between you, keeping a journal only the two of you can see, and a handful of small daily rituals to stay connected — a "thinking of you" ping, a daily shared question, a lightweight daily duel, and a shared trip planner for the reunion itself.

Built with Next.js (App Router), Vercel Postgres, Prisma, NextAuth, and Web Push.

## Assumptions made building this (v1)

The original project spec flagged a few decisions as "confirm before building." This build went ahead with the spec's own recommended defaults so there was something concrete to react to:

- **Auth:** invite-only email + password (NextAuth Credentials provider). Signup is hard-capped at 2 accounts and requires a shared `INVITE_CODE` you set as an env var — no email/SMTP provider required.
- **Journal editing:** entries can't be edited, and can only be deleted by their author within a 15-minute grace period after posting.
- **Journal privacy:** fully shared — there's no private/"just for me" entry toggle. Every entry either of you writes is visible to both.

## v2 additions

Built after the initial spec, based on what you two said you wanted more of: real-time connection, shared play, reunion planning, and lighter-weight emotional check-ins.

- **"Thinking of you" ping** — a one-tap button (top nav) that pings your partner instantly. Shows as a live banner if they're on the app, and as a push notification if not.
- **Daily connection prompt** (`/connect`) — one shared question a day. Each of you answers independently; answers stay hidden until *both* have answered, then reveal together. Tracks a streak of consecutive both-answered days.
- **Duel of the Day** (`/connect`) — a 5-question daily round mixing trivia (objectively scored) and "would you pick the same thing" opinion questions (scored by whether your answers match). Works async (answer whenever) or live (both jump in together).
- **Trip planner** (`/trip`) — a shared checklist for the actual reunion: packing, itinerary, bookings, notes. Either of you can add, check off, or remove items.
- **Push notifications** — browser Web Push (no third-party email service) for pings, "your partner answered today's question/duel," journal-inactivity nudges (after 3 quiet days, then weekly), and countdown/together milestones. Opt-in per device from Settings. Everything else in the app works fine if this is never configured — it's additive, not load-bearing.

## Stack

- **Frontend:** Next.js 14 (App Router, React 18, TypeScript), Tailwind CSS
- **Backend:** Next.js Route Handlers (Vercel Serverless Functions) + a Vercel Cron job for daily nudges
- **Database:** Vercel Postgres via Prisma
- **Auth:** NextAuth (JWT sessions, Credentials provider, bcrypt password hashing)
- **Timezone math:** Luxon
- **Push notifications:** Web Push (`web-push` package + VAPID keys, no third-party push service)

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` — a Postgres connection string. For local dev against a real Vercel Postgres database, run `vercel env pull` after linking the project, or point at any local/hosted Postgres instance.
   - `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`.
   - `NEXTAUTH_URL` — `http://localhost:3000` for local dev.
   - `INVITE_CODE` — any shared secret phrase; whoever signs up needs to enter it.
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` — generate with `npx web-push generate-vapid-keys`; the public key goes in both vars (one for the browser, one for the server), the private key only in `VAPID_PRIVATE_KEY`. Optional — push notifications no-op without these.
   - `VAPID_SUBJECT` — a `mailto:` address, required by the Web Push protocol.
   - `CRON_SECRET` — generate with `openssl rand -base64 24`. Required for the daily nudge cron job to authenticate.
3. Push the schema to your database:
   ```bash
   npm run db:push
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```
5. Visit `/signup` and create both accounts (one at a time — the second signup will need the same invite code). The first account gets the amber accent, the second gets ember.

## Deploying to Vercel

1. Create a Vercel Postgres database and link it to the project (`Storage` tab in the Vercel dashboard). This automatically wires up `DATABASE_URL` in your project's environment variables — note that Vercel/Neon often marks this as a **sensitive** variable, meaning you can set it but can't view/copy it back out of the dashboard afterward.
2. Add `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (your production URL), `INVITE_CODE`, the three `VAPID_*` vars (+ `NEXT_PUBLIC_VAPID_PUBLIC_KEY`), `VAPID_SUBJECT`, and `CRON_SECRET` as environment variables in the Vercel project settings. Set them for **Production** (and Preview too, if you want preview deployments to work).
3. Create the database tables. Either:
   - Run `npx prisma db push` from a machine with `DATABASE_URL` pointed at production, or
   - Paste the equivalent `CREATE TABLE...` SQL into your database's own SQL editor (Vercel Postgres is Neon-backed — find it via Storage → your database → "Open in Neon" → SQL Editor) if the connection string is sensitive/hidden and you'd rather not extract it.
4. Vercel Cron (configured in `vercel.json`) will automatically start hitting `/api/cron/daily` once deployed — no extra setup beyond the `CRON_SECRET` env var.
5. Redeploy after adding env vars (existing deployments don't pick up new ones automatically).
6. Visit `/signup` on the deployed URL to create both accounts.

## Project structure

```
src/
  app/
    login/, signup/         — auth pages (outside the authenticated shell)
    (app)/                  — authenticated shell: home, countdown, timezones, journal, connect, trip, settings
    api/                    — route handlers: auth, signup, relationship config, journal, profile,
                               ping, prompt, duel, trip, push subscribe/unsubscribe, cron/daily
  components/                — shared UI (countdown display, journal cards, timezone overlap bar,
                               daily prompt, duel of the day, trip list, ping button/banner, notification setup)
  lib/                       — Prisma client, NextAuth config, session helpers, timezone/milestone logic,
                               daily prompt bank, duel question bank, push-sending helper
public/
  sw.js                      — minimal service worker, just for Web Push (no offline caching)
prisma/
  schema.prisma              — data model: users, relationship_config, journal_entries, journal_reactions,
                               pings, prompt_answers, duel_answers, trip_items, push_subscriptions
vercel.json                  — daily cron schedule for /api/cron/daily
```

## Build order this followed

**v1** matched the spec's phased plan: auth/accounts → countdown → timezone planner → shared journal → design pass. **v2** added the connection features on top, front-loading the shared infrastructure (schema, push notifications) before building each feature on it.

## Explicitly out of scope (still)

Photo sharing/gallery and video call scheduling/booking remain out of scope, per the original spec. Everything else originally listed as "future" (notifications/reminders) is now built.
