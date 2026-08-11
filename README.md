# Us, Apart — Long-Distance Companion

A shared, two-person app for tracking the countdown to your next reunion, navigating the time zones between you, and keeping a journal only the two of you can see.

Built with Next.js (App Router), Vercel Postgres, Prisma, and NextAuth.

## Assumptions made building this

The project spec flagged a few decisions as "confirm before building." This build went ahead with the spec's own recommended defaults so there was something concrete to react to:

- **Auth:** invite-only email + password (NextAuth Credentials provider). Signup is hard-capped at 2 accounts and requires a shared `INVITE_CODE` you set as an env var — no email/SMTP provider required.
- **Journal editing:** entries can't be edited, and can only be deleted by their author within a 15-minute grace period after posting.
- **Journal privacy:** fully shared — there's no private/"just for me" entry toggle. Every entry either of you writes is visible to both.

If any of these should be different, they're isolated enough to change — see `src/app/api/signup/route.ts`, `src/app/api/journal/[id]/route.ts`, and the `JournalEntry` model in `prisma/schema.prisma`.

## Stack

- **Frontend:** Next.js 14 (App Router, React 18, TypeScript), Tailwind CSS
- **Backend:** Next.js Route Handlers (deployed as Vercel Serverless/Edge-adjacent functions)
- **Database:** Vercel Postgres via Prisma
- **Auth:** NextAuth (JWT sessions, Credentials provider, bcrypt password hashing)
- **Timezone math:** Luxon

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

1. Create a Vercel Postgres database and link it to the project (`Storage` tab in the Vercel dashboard, or `vercel postgres create`). This automatically wires up `DATABASE_URL` in your project's environment variables.
2. Add `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (your production URL), and `INVITE_CODE` as environment variables in the Vercel project settings.
3. Deploy. The `build` script runs `prisma generate` automatically; run `npx prisma db push` once (locally, pointed at the production `DATABASE_URL`, or via a one-off Vercel deployment step) to create the tables before the first signup.
4. Visit `/signup` on the deployed URL to create both accounts.

## Project structure

```
src/
  app/
    login/, signup/         — auth pages (outside the authenticated shell)
    (app)/                  — authenticated shell: home, countdown, timezones, journal, settings
    api/                    — route handlers: auth, signup, relationship config, journal, profile
  components/                — shared UI (countdown display, journal cards, timezone overlap bar, forms)
  lib/                       — Prisma client, NextAuth config, session helpers, timezone/milestone logic
prisma/
  schema.prisma              — data model (users, relationship_config, journal_entries, journal_reactions)
```

## Build order this followed

Matches the spec's phased plan: auth/accounts → countdown → timezone planner → shared journal → design pass (warm/analog styling applied throughout rather than as a separate final pass).

## Explicitly out of scope (per spec)

Push notifications/reminders, photo sharing/gallery, video call scheduling/booking, and any integration with other single-user tools in the same visual ecosystem.
