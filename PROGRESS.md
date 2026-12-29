# Progress — Salon Booking App

- **Country / Payments:** India -> **Razorpay (TEST mode)** in Phase 6

## Completed
- [x] Saved full project prompt to `PROMPT.md`
- [x] Explained full-stack architecture and accounts/costs
- [x] **Phase 0: Basics & Project Setup**
  - Verified Node.js (`v24.18.0`), npm (`11.16.0`), Git (`2.53.0.windows.1`)
  - Learned HTTP, status codes, APIs, JSON, and Phase 0 stack basics
  - Scaffolded Next.js `16.4.2` + React `19.3.0` + TypeScript + Tailwind CSS v4 + ESLint
  - Created `.env.example`, updated `.gitignore` with `!.env.example`
  - Verified `http://localhost:3000` loads, fixed Git email, pushed initial commit to GitHub (`origin`)
- [x] **Phase 1: Frontend (Fake Data Only)**
  - Applied warm stationery theme (`#EFE9DD`, `#E5DED0`, `#141C2B`, `#2C4A8F` text/rules only, `Newsreader` + `Courier Prime`, zero border-radius)
  - Built 6-section `/` landing page with travelling salon shears SVG, spread wordmark, and self-drawing cut-geometry demonstration
  - Browser-checked `/` (`0` console errors, all 7 fonts HTTP `200`, scroll travel measured `+151.49px` viewport Y / wordmark `+48%` sink across `0 -> 700px`), fixed scissor mid-scroll overlap
  - Built `/services` (category filters), `/book` (validation, loading & simulated error states, receipt), `/bookings` (reschedule/cancel/empty state), `/login` (tabs preview), `/admin` (stats/tables preview)
  - Passed `npx tsc --noEmit` and `npx eslint src` (0 errors, 0 warnings)
  - Added Phase 1 lesson to `LEARNING.md`

## In Progress (User Finish-Up for Phase 1)
- [ ] Hand-test all Phase 1 pages (including breaking forms & refreshing)
- [ ] Complete small self-edit (add a 9th service in `src/lib/mock-data.ts`)
- [ ] Answer 3 Phase 1 quiz questions
- [ ] Commit Phase 1 changes and push to GitHub

## Next Up
- [ ] **Phase 2: Database** (PostgreSQL on Neon + Prisma)
- [ ] **Phase 3: REST API & CRUD**
- [ ] **Phase 4: Authentication & Authorization** (Better Auth)
- [ ] **Phase 5: Booking Logic** (transactions, constraints, holds, time zones)
- [ ] **Phase 6: Payments** (Razorpay TEST mode)
- [ ] **Phase 7: Other APIs** (Resend email + Google Calendar API)
- [ ] **Phase 8: Security** (OWASP Top 10)
- [ ] **Phase 9: Testing** (Vitest + Playwright)
- [ ] **Phase 10: Admin & Management** (dashboard, logs, Sentry, backups)
- [ ] **Phase 11: Deployment** (GitHub Actions, Vercel, production DB, webhooks)
