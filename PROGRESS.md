# Progress — Salon Booking App

- **Country / Payments:** India -> **Razorpay (TEST mode)** in Phase 6

## Completed
- [x] Saved full project prompt to `PROMPT.md`
- [x] Explained full-stack architecture and accounts/costs
- [x] **Phase 0: Basics & Project Setup**
- [x] **Phase 1: Frontend (Fake Data Only)**
- [x] **Phase 2: Database (PostgreSQL on Neon + Prisma 7)**
- [x] **Phase 3: REST API & CRUD (Connected to Neon)**
  - Installed `zod@4.6.7` and created `src/lib/validators.ts`
  - Built `/api/services`, `/api/services/[id]`, `/api/slots`, `/api/bookings`, `/api/bookings/[id]`
  - Connected `/`, `/services`, `/book`, `/bookings`, and `/admin` to live Neon data
  - Added Phase 3 lesson to `LEARNING.md`

## In Progress (User Finish-Up for Phase 3)
- [ ] Hand-test booking, rescheduling, cancelling, and refreshing (`F5`) to see Neon persistence
- [ ] Small self-edit in `src/lib/validators.ts`
- [ ] Answer 3 Phase 3 quiz questions
- [ ] Commit Phase 3 changes and push to GitHub

## Next Up
- [ ] **Phase 4: Authentication & Authorization** (Better Auth: sessions, cookies, password hashing, password reset, customer & admin roles)
- [ ] **Phase 5: Booking Logic** (transactions, constraints, holds, time zones)
- [ ] **Phase 6: Payments** (Razorpay TEST mode)
- [ ] **Phase 7: Other APIs** (Resend email + Google Calendar API)
- [ ] **Phase 8: Security** (OWASP Top 10)
- [ ] **Phase 9: Testing** (Vitest + Playwright)
- [ ] **Phase 10: Admin & Management** (dashboard, logs, Sentry, backups)
- [ ] **Phase 11: Deployment** (GitHub Actions, Vercel, production DB, webhooks)
