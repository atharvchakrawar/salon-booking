# Progress — Salon Booking App

- **Country / Payments:** India -> **Razorpay (TEST mode)** in Phase 6

## Completed
- [x] Saved full project prompt to `PROMPT.md`
- [x] Explained full-stack architecture and accounts/costs
- [x] **Phase 0: Basics & Project Setup**
- [x] **Phase 1: Frontend (Fake Data Only)**
- [x] **Phase 2: Database (PostgreSQL on Neon + Prisma 7)**
- [x] **Phase 3: REST API & CRUD (Connected to Neon)**
- [x] **Phase 4: Authentication & Authorization (Better Auth)**
  - Installed `better-auth@1.7.32`, added `BETTER_AUTH_SECRET` & `BETTER_AUTH_URL`
  - Updated `prisma/schema.prisma` with `Session`, `Account`, `Verification` and migrated Neon
  - Configured `src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/lib/session.ts`, `/api/auth/[...all]`
  - Wired `/login` (Sign In, Create Account, Forgot Password), `/reset-password`, and session-aware `Navbar`
  - Locked `/bookings`, `/admin`, `/api/bookings/**`, and `/api/services/**` writes behind session, ownership, and `ADMIN` role checks
  - Added Phase 4 lesson to `LEARNING.md`

## In Progress (User Finish-Up for Phase 4)
- [ ] Hand-test signup, login, forgot password (terminal link), `/bookings` ownership, and `/admin` 403 block
- [ ] Promote one account to `ADMIN` in Prisma Studio to test `/admin`
- [ ] Small self-edit in `src/lib/auth.ts`
- [ ] Answer 3 Phase 4 quiz questions
- [ ] Commit Phase 4 changes and push to GitHub

## Next Up
- [ ] **Phase 5: Booking Logic** (transactions, DB unique constraint so two people never book the same slot, expiring unpaid holds, time zones)
- [ ] **Phase 6: Payments** (Razorpay TEST mode)
- [ ] **Phase 7: Other APIs** (Resend email + Google Calendar API)
- [ ] **Phase 8: Security** (OWASP Top 10)
- [ ] **Phase 9: Testing** (Vitest + Playwright)
- [ ] **Phase 10: Admin & Management** (dashboard, logs, Sentry, backups)
- [ ] **Phase 11: Deployment** (GitHub Actions, Vercel, production DB, webhooks)
