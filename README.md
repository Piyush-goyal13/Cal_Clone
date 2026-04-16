# Cal Clone — A Scheduling Platform

A functional Cal.com-style scheduling application built for the Scaler SDE Intern
Fullstack Assignment. Create event types, set availability, share a public booking
link, and manage bookings from a single dashboard.

> **Live demo:** https://cal-clone-5a9d.onrender.com
>
> **Repo:** https://github.com/Piyush-goyal13/Cal_Clone.git

---

## Table of contents

1. [Tech stack](#tech-stack)
2. [Features](#features)
3. [Quickstart — get the app running in 5 minutes](#quickstart)
4. [Attaching your own database](#attaching-your-own-database)
   - [Option A — Neon (free, cloud Postgres)](#option-a--neon-free-cloud-postgres-fastest)
   - [Option B — Supabase (free, cloud Postgres)](#option-b--supabase-free-cloud-postgres)
   - [Option C — Local Postgres (Docker)](#option-c--local-postgres-with-docker)
   - [Option D — Local Postgres (native install)](#option-d--local-postgres-native-install)
5. [Database schema](#database-schema)
6. [Project structure](#project-structure)
7. [Scripts reference](#scripts-reference)
8. [Deployment](#deployment)
9. [Assumptions](#assumptions)
10. [Troubleshooting](#troubleshooting)

---

## Tech stack

| Layer    | Tech                                                                 |
| -------- | -------------------------------------------------------------------- |
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS          |
| UI kit   | shadcn/ui primitives + Aceternity UI (background beams, spotlight)   |
| Backend  | Next.js API routes (same deployment, no separate server)             |
| Database | PostgreSQL (any provider — Neon, Supabase, Railway, local)           |
| ORM      | Prisma                                                               |
| Misc     | Zod (validation), date-fns, Framer Motion, Lucide icons, Sonner      |

No separate backend service: API routes live under `src/app/api/*` and run in the
same Next.js deployment.

---

## Features

### Core (assignment required)

- **Event types management** — create / edit / delete event types with title,
  description, duration, color, and a URL slug. Each slug generates a unique
  public booking link at `/<username>/<slug>`.
- **Availability settings** — weekly working-hours editor with multiple windows
  per day and a timezone selector.
- **Public booking page** — Cal.com-style layout with a calendar, available-time
  column, and booking form. Slots that conflict with existing bookings are
  automatically hidden. Double-booking is also rejected server-side.
- **Bookings dashboard** — tabs for Upcoming, Past, and Cancelled. One-click
  cancel with confirmation.

### Nice-to-haves included

- **Buffer time** — add padding between meetings (per event type).
- **Date overrides** — schema and slot-logic support for blocking specific
  dates or changing hours (no UI yet, but the API honors them).
- **Timezone aware** — slot computation uses the host's schedule timezone and
  renders in the viewer's browser timezone.
- **Booker cancellation** — the confirmation page exposes a cancel button for
  the booker, not just the admin.

### Intentionally out of scope

Multi-user auth, email/SMS notifications, and rescheduling UI — called out as
"good to have" in the brief. The schema already supports adding them later.

---

## Quickstart

**You need:** Node.js 18+, a Postgres connection string. Nothing else.

```bash
# 1. Install dependencies
npm install

# 2. Copy the env template and paste your DATABASE_URL into it
cp .env.example .env
# then edit .env — see "Attaching your own database" below

# 3. Create the tables and seed sample data
npm run db:push
npm run db:seed

# 4. Run the dev server
npm run dev
```

Visit the app:

- `http://localhost:3000` — landing page
- `http://localhost:3000/dashboard` — admin dashboard
- `http://localhost:3000/demo/15min` — public booking page (seeded)

---

## Attaching your own database

This project uses PostgreSQL via Prisma. **Any** Postgres database works — pick
whichever option is easiest for you.

All you need is a connection string in the form:

```
postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public
```

Put it in `.env` as `DATABASE_URL`, then run the two migration commands. That's
it.

### Option A — Neon (free, cloud Postgres, fastest)

1. Go to [neon.tech](https://neon.tech) and sign up (free tier, no card).
2. Create a new project. Accept the defaults.
3. On the project dashboard, click **Connection string** and copy the string
   labeled **Prisma** (it includes `?sslmode=require`).
4. Paste it into `.env`:

   ```env
   DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
   ```

5. Run:

   ```bash
   npm run db:push
   npm run db:seed
   npm run dev
   ```

### Option B — Supabase (free, cloud Postgres)

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Wait for provisioning (~2 minutes).
3. **Project Settings → Database → Connection string → URI**. Copy it.
4. Replace `[YOUR-PASSWORD]` in the string with your DB password.
5. Paste it into `.env` as `DATABASE_URL` and run:

   ```bash
   npm run db:push
   npm run db:seed
   npm run dev
   ```

> **Supabase tip:** use the **Session pooler** connection string (port 5432 or
> 6543). The direct connection can be unstable from some networks.

### Option C — Local Postgres with Docker

If you have Docker installed:

```bash
docker run --name cal-clone-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=calclone \
  -p 5432:5432 \
  -d postgres:16
```

Then in `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/calclone?schema=public"
```

Then:

```bash
npm run db:push
npm run db:seed
npm run dev
```

### Option D — Local Postgres (native install)

On macOS:

```bash
brew install postgresql@16
brew services start postgresql@16
createdb calclone
```

On Ubuntu/Debian:

```bash
sudo apt install postgresql
sudo -u postgres createdb calclone
```

Then in `.env`:

```env
DATABASE_URL="postgresql://YOUR_OS_USER@localhost:5432/calclone?schema=public"
```

Then the usual:

```bash
npm run db:push
npm run db:seed
npm run dev
```

### Switching providers later

If you change `DATABASE_URL`, just re-run `npm run db:push` to recreate the
schema on the new database, then `npm run db:seed` to populate it.

> **Want to use MySQL instead of Postgres?** Edit `prisma/schema.prisma` and
> change `provider = "postgresql"` to `provider = "mysql"`, then re-run
> `npm run db:push`. Everything else works unchanged.

---

## Database schema

See [`prisma/schema.prisma`](./prisma/schema.prisma) for the full source of
truth. Summary:

- **User** — single admin user (seeded as `demo`).
- **EventType** — title, description, slug, duration, color, buffer, active.
- **Schedule** — a named collection of availability rules (per user).
- **Availability** — weekly recurring window: day-of-week + start/end time.
- **DateOverride** — optional per-date override (block or change hours).
- **Booking** — a scheduled meeting with status CONFIRMED / CANCELLED.

Relationships:

```
User ─┬─< EventType ─< Booking
      └─< Schedule ─┬─< Availability
                    └─< DateOverride
```

Run `npm run db:studio` to explore the data visually in Prisma Studio.

---

## Project structure

```
.
├── prisma/
│   ├── schema.prisma          # data model
│   └── seed.ts                # sample user, event types, bookings
├── src/
│   ├── app/
│   │   ├── (admin)/           # admin routes share the sidebar layout
│   │   │   ├── dashboard/
│   │   │   ├── event-types/   # list + new + edit
│   │   │   ├── availability/
│   │   │   └── bookings/
│   │   ├── [username]/[slug]/ # public booking page
│   │   ├── booking/[id]/      # confirmation + cancellation page
│   │   ├── api/               # backend routes
│   │   │   ├── event-types/
│   │   │   ├── availability/
│   │   │   ├── slots/
│   │   │   └── bookings/
│   │   ├── layout.tsx
│   │   ├── page.tsx           # landing
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                # shadcn primitives
│   │   ├── aceternity/        # aceternity-inspired effects
│   │   └── sidebar.tsx
│   └── lib/
│       ├── prisma.ts          # Prisma singleton
│       ├── slots.ts           # slot-availability algorithm
│       ├── auth.ts            # single-user helper
│       └── utils.ts
├── .env.example
├── README.md
├── package.json
└── ... (tailwind, tsconfig, next, postcss configs)
```

---

## Scripts reference

| Command            | Purpose                                                |
| ------------------ | ------------------------------------------------------ |
| `npm run dev`      | Start Next.js dev server on port 3000                  |
| `npm run build`    | Production build (also runs `prisma generate`)         |
| `npm start`        | Start the production server                            |
| `npm run db:push`  | Sync Prisma schema to the database (no migration file) |
| `npm run db:migrate` | Create and apply a migration file                    |
| `npm run db:seed`  | Run `prisma/seed.ts` to create sample data             |
| `npm run db:studio`| Open Prisma Studio — a GUI for your database          |
| `npm run lint`     | Run ESLint                                             |

---

## Deployment

### Vercel (recommended)

1. Push the repo to GitHub.
2. Import the project at [vercel.com/new](https://vercel.com/new).
3. Add environment variables:
   - `DATABASE_URL` — your cloud Postgres connection string (Neon/Supabase).
   - `NEXT_PUBLIC_APP_URL` — your deployed URL, e.g. `https://cal-clone.vercel.app`.
4. Deploy. Vercel runs `npm run build`, which also runs `prisma generate`.
5. After first deploy, run `npx prisma db push` locally (pointed at the prod
   `DATABASE_URL`) to create tables, then `npm run db:seed` to seed. Or run
   them as a one-off via Vercel's "run command" integration.

### Railway / Render / Fly

Any Node hosting works. Set `DATABASE_URL` and the build/start commands:

- Build: `npm install && npm run build`
- Start: `npm start`

---

## Assumptions

- **Single admin user.** The brief says "assume a default user is logged in."
  The seed script creates one user (`demo@calclone.dev`, username `demo`).
  Public booking URLs are `/demo/<slug>`. All admin routes act on that user via
  `getDefaultUser()` in `src/lib/auth.ts`.
- **PostgreSQL.** Chosen because Neon and Supabase make cloud deploy free and
  trivial. Switching to MySQL is a one-line change in the Prisma schema.
- **Time handling.** Availability is stored as `HH:mm` strings interpreted in
  the schedule's IANA timezone. Booking times are stored as UTC `DateTime` and
  rendered in the viewer's browser timezone on the public page. The host sees
  times in the booker's timezone on the dashboard.
- **Slot computation.** Runs server-side on every request. Not cached — that's
  deliberate, since double-booking protection needs fresh data.
- **No email.** The confirmation page says we "would normally" email the
  booker. Wiring in a real provider (Resend, Postmark) is a future
  enhancement.

---

## Troubleshooting

**`Error: Environment variable not found: DATABASE_URL`**
You haven't created `.env`. Run `cp .env.example .env` and paste your
connection string.

**`Can't reach database server`**
Your `DATABASE_URL` is wrong, or your provider requires `?sslmode=require` at
the end (most cloud providers do). Also check that your IP is allowlisted
(Supabase/Neon allow all by default, but some providers don't).

**Tables not created**
Run `npm run db:push`. This reads `prisma/schema.prisma` and creates the
tables. If you see "No pending migrations," you're fine — it means the tables
already exist.

**`No user in database`**
You forgot to seed. Run `npm run db:seed`.

**Slots don't show up on the booking page**
Check that (a) the event type is active, (b) the schedule timezone has
availability for that weekday, and (c) the selected date is not in the past.

---

Built as the Scaler SDE Intern Fullstack assignment submission.
