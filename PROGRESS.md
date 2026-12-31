# Progress — Salon Booking App

- **Country / Payments:** India -> **Razorpay (TEST mode)** in Phase 6

## Completed
- [x] Saved full project prompt to `PROMPT.md`
- [x] Explained full-stack architecture and accounts/costs
- [x] **Phase 0: Basics & Project Setup**
  - Verified Node.js (`v24.18.0`), npm (`11.16.0`), Git (`2.53.0.windows.1`)
  - Scaffolded Next.js `16.4.2` + React `19.3.0` + TypeScript + Tailwind CSS v4 + ESLint
  - Pushed initial commit to GitHub (`origin`)
- [x] **Phase 1: Frontend (Fake Data Only)**
  - Applied warm stationery theme (`#EFE9DD`, `#E5DED0`, `#141C2B`, `#2C4A8F` text/rules only, `Newsreader` + `Courier Prime`, zero border-radius)
  - Built 6-section `/` landing page with travelling salon shears, spread wordmark, and self-drawing cut-geometry SVG
  - Built `/services`, `/book`, `/bookings`, `/login`, `/admin` (all passed `tsc --noEmit` and `eslint src`)
- [x] **Phase 2: Database (PostgreSQL on Neon + Prisma 7)**
  - Created free Neon PostgreSQL project (`salon-booking`, Singapore region)
  - Configured `.env` (ignored by Git) with pooled `DATABASE_URL` and direct `DIRECT_URL`
  - Pinned Prisma `7.10.1` (`@prisma/adapter-pg`, `pg`, `dotenv`, `tsx`) for Better Auth compatibility
  - Created `prisma.config.ts`, `prisma/schema.prisma`, `src/lib/prisma.ts`, `prisma/seed.ts`
  - Validated schema, generated Prisma Client, applied first migration (`20261231054516_init`), seeded Neon DB
  - Added Phase 2 lesson to `LEARNING.md`

## In Progress (User Finish-Up for Phase 2)
- [ ] Hand-test Prisma Studio & double-run seed
- [ ] Small self-edit (optional extra slot or service edit in `prisma/seed.ts`)
- [ ] Answer 3 Phase 2 quiz questions
- [ ] Commit Phase 2 changes and push to GitHub

## Next Up
- [ ] **Phase 3: REST API & CRUD** (connect frontend to Neon via GET/POST/PATCH/DELETE + Zod validation)
- [ ] **Phase 4: Authentication & Authorization** (Better Auth)
- [ ] **Phase 5: Booking Logic** (transactions, constraints, holds, time zones)
- [ ] **Phase 6: Payments** (Razorpay TEST mode)
- [ ] **Phase 7: Other APIs** (Resend email + Google Calendar API)
- [ ] **Phase 8: Security** (OWASP Top 10)
- [ ] **Phase 9: Testing** (Vitest + Playwright)
- [ ] **Phase 10: Admin & Management** (dashboard, logs, Sentry, backups)
- [ ] **Phase 11: Deployment** (GitHub Actions, Vercel, production DB, webhooks)
