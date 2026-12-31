# Learning Log — Salon Booking App

---

## Phase 0: The Basics & Project Setup

### What we learned
- **How web apps work:** A full-stack app has three main parts:
  1. **Browser (Frontend):** What the customer sees and clicks.
  2. **Server (Backend):** Checks rules, handles logins, talks to payment/email services.
  3. **Database:** Permanently stores users, services, slots, bookings, and payments.
- **HTTP:** The message format browsers and servers use.
  - Methods: `GET` (read), `POST` (create), `PATCH` (update), `DELETE` (remove).
  - Status codes: `200` OK, `201` Created, `400` Bad Request, `401` Unauthorized, `404` Not Found, `500` Server Error.
- **API & JSON:** An API is the waiter between browser and server. JSON is simple labeled text (`{ "name": "Haircut", "priceInr": 500 }`) sent back and forth.
- **Our Phase 0 stack:**
  - **Node.js + npm:** Runs JavaScript on your computer/server and installs packages.
  - **Next.js (`16.4.2`):** Builds both frontend pages and backend APIs in one project using React.
  - **TypeScript:** JavaScript with type labels to catch typos early.
  - **Tailwind CSS (`v4`):** Style elements using short class names directly in JSX.
  - **Git:** Tracks every snapshot (commit) of our code.
- **Real error we saw:** `ENOENT` ("Error NO ENTry") means a file doesn't exist where the command looked for it. `npm install` looks for `package.json` in your current terminal folder.

### Why we did this setup first
- Keeping `.env` files out of Git (while tracking `.env.example`) protects secret API keys from leaking onto GitHub.
- Having Next.js + TypeScript + Tailwind running locally gives us a clean foundation before building real pages (Phase 1) and the database (Phase 2).

### How data flows right now
`Browser (http://localhost:3000)` -> `Next.js dev server on your PC` -> returns starter HTML, CSS, and JS -> `Browser draws the page` (no database yet).

### Key files
- `package.json` — lists app name, scripts (`dev`, `build`, `start`, `lint`), and dependencies.
- `package-lock.json` — locks exact installed package versions.
- `src/app/layout.tsx` — shared outer HTML shell (`<html>`, `<body>`, page title, fonts).
- `src/app/page.tsx` — the home page shown at `/`.
- `src/app/globals.css` — global styles and Tailwind CSS setup.
- `.gitignore` — tells Git to ignore `node_modules/`, `.next/`, and real `.env*` files (but allow `.env.example`).
- `.env.example` — safe list of environment variable names with no real secrets.
- `PROMPT.md` — our full project plan and rules.

---

## Phase 1: Frontend (Fake Data Only)

### What we learned
- **Components & JSX:** Reusable functions returning HTML-like markup inside `.tsx` files (`className` instead of `class`).
- **Props:** Inputs passed into a component (for example `<ServiceCard service={service} />`).
- **State (`useState`):** Memory inside a browser-side component (`"use client"`). Changing state (category filters, booking form inputs, mobile menu, reschedule panels) redraws just what changed.
- **Server vs. Client Components:** Next.js pages are Server Components by default; interactive pieces start with `"use client";`.
- **Loading, error & empty states:** Always handle waiting (`isSubmitting`), broken submissions (error banner + validation), and empty lists (`bookings.length === 0`).
- **Responsive design:** Tailwind breakpoints (`sm:`, `md:`, `lg:`) adapt layouts from phone width up to wide desktops.
- **Editorial motion & accessibility:**
  - `useRef` + `requestAnimationFrame` for smooth scroll-bound transforms (`TravellingScissors`, `SpreadWordmark`) without re-rendering React on every pixel.
  - `IntersectionObserver` + `path.getTotalLength()` / `strokeDashoffset` for self-drawing SVG lines (`CutDemonstration`).
  - `prefers-reduced-motion: reduce` hides/disables motion safely, and `.motion-ok` scopes reveal animations so content never stays hidden.

### Why we built the UI with fake data first
- It lets us design and test every screen, button, form, and state quickly without juggling database errors, logins, or payments at the same time.
- Notice the limitation: refreshing the browser resets every change because nothing is stored in a database yet (we fix that in Phase 2!).

### How data flows right now
`src/lib/mock-data.ts` (static TypeScript arrays) -> React components -> browser `useState` memory. No HTTP API calls and no database reads/writes yet.

### Key files
- `src/lib/mock-data.ts` — TypeScript types, salon info, services, dates, slots, cut variants, and sample bookings.
- `src/app/globals.css` & `src/app/layout.tsx` — warm stationery palette (`#EFE9DD`, `#E5DED0`, `#141C2B`, `#2C4A8F` text/rules only), `Newsreader` + `Courier Prime` fonts, zero border-radius.
- `src/components/Navbar.tsx` & `src/components/Footer.tsx` — fixed translucent nav and minimal hairline footer.
- `src/components/TravellingScissors.tsx` — fixed SVG salon shears travelling along viewport `%` keyframes on scroll.
- `src/components/SpreadWordmark.tsx` — full-width cropped `AURASTUDIO` wordmark spreading on scroll.
- `src/components/CutDemonstration.tsx` — variant picker (`aria-pressed`) + self-drawing `#2C4A8F` cut geometry SVG.
- `src/components/MotionController.tsx` — reduced-motion guard and one-time scroll reveals.
- `src/app/page.tsx` — 6-section landing page.
- `src/app/services/page.tsx` & `src/components/ServicesCatalog.tsx` — category filter & tariff grid.
- `src/app/book/page.tsx` & `src/components/BookingForm.tsx` — interactive booking form with validation, loading state, simulated error toggle, and receipt.
- `src/app/bookings/page.tsx` & `src/components/BookingsManager.tsx` — reschedule, cancel, and empty-state preview.
- `src/app/login/page.tsx` & `src/components/AuthForm.tsx` — Sign In / Create Account tabs preview.
- `src/app/admin/page.tsx` & `src/components/AdminPreview.tsx` — KPI strip, bookings table, and tariff overview preview.

---

## Phase 2: Database (PostgreSQL on Neon + Prisma 7)

### Plain-language breakdown
- **PostgreSQL:** The **actual database software** — like a very strict, super-fast filing cabinet with tables, rows, columns, and rules linking them together.
- **Neon:** The **cloud landlord / host** that runs PostgreSQL for us on the internet for free (so you don't have to install and manage PostgreSQL on your laptop).
- **Prisma (v7):** The **translator (ORM)** between TypeScript and PostgreSQL. Instead of hand-writing SQL strings everywhere, we describe tables in `prisma/schema.prisma` and call clean TypeScript functions like `prisma.service.findMany()`.
  - *Why Prisma 7 instead of Prisma 8:* Prisma 8 released in Dec 2026, and Better Auth's official Prisma adapter currently supports Prisma 6 & 7 only.
- **Pooled vs. Direct URLs:**
  - `DATABASE_URL` (**pooled**, has `-pooler`): used by our running app to share connections cleanly under traffic.
  - `DIRECT_URL` (**direct**, no `-pooler`): used by Prisma CLI for migrations and seeding.
- **Migration (`prisma/migrations/.../migration.sql`):** A saved step-by-step SQL recipe that builds or updates tables safely (like Git history for your database structure).
- **Seed (`prisma/seed.ts`):** A repeatable script using `upsert` that fills starter rows (8 services, 15 slots, 3 users, 2 bookings, 2 payments) without duplicating data when re-run.
- **Prisma Studio (`npx prisma studio`):** A visual spreadsheet-like browser UI to inspect your real Neon tables.

### Key files
- `prisma.config.ts` — Prisma 7 CLI settings (`DIRECT_URL`, schema path, seed command).
- `prisma/schema.prisma` — blueprint for `User`, `Service`, `Slot`, `Booking`, `Payment`, and enums.
- `prisma/migrations/20261231054516_init/migration.sql` — exact SQL generated to create all 5 tables.
- `prisma/seed.ts` — idempotent starter data script.
- `src/lib/prisma.ts` — singleton Prisma Client using `@prisma/adapter-pg` and `DATABASE_URL`.
- `.env` (secret, ignored by Git) & `.env.example` (safe placeholder template).

### How data will flow (starting Phase 3)
`Browser` -> `Next.js API route` -> `Prisma Client (src/lib/prisma.ts)` -> `PostgreSQL on Neon` -> returns JSON -> `Browser updates UI`.

---

## Phase 3: REST API & CRUD (Connected to Neon)

### What we learned
- **Why we need a REST API:** The browser runs on the user's device, so it can never safely hold database passwords or run SQL directly. Instead, it sends HTTP requests (`GET`, `POST`, `PATCH`, `DELETE`) to our Next.js API routes on the server.
- **CRUD:** **C**reate (`POST` -> `201`), **R**ead (`GET` -> `200`), **U**pdate (`PATCH` -> `200`), **D**elete (`DELETE` -> `200`).
- **Status codes:** `200` OK, `201` Created, `400` Bad Request (invalid input), `404` Not Found, `409` Conflict (slot already taken / duplicate), `500` Server Error.
- **Zod (`4.6.7`):** Our server-side "bouncer" (`src/lib/validators.ts`). Checks every incoming JSON body before it touches PostgreSQL, even if someone skips the webpage and sends raw requests.
- **Never trust client prices:** `POST /api/bookings` looks up `service.priceInr` directly from Neon in PostgreSQL — the browser only sends `serviceId` and `slotId`.

### How data flows now
`Browser (/book, /services, /bookings, /admin)` -> `HTTP fetch(/api/...)` -> `Next.js API Route (Zod validation)` -> `Prisma Client` -> `PostgreSQL on Neon` -> `JSON response` -> `Browser updates UI` (and survives page refreshes!).

### Key files
- `src/lib/validators.ts` — Zod validation schemas for services and bookings.
- `src/app/api/services/route.ts` — `GET` (with `?category=`) and `POST /api/services`.
- `src/app/api/services/[id]/route.ts` — `GET`, `PATCH`, and `DELETE` (archives if bookings exist).
- `src/app/api/slots/route.ts` — `GET /api/slots?date=YYYY-MM-DD` with live availability.
- `src/app/api/bookings/route.ts` — `GET` and `POST /api/bookings`.
- `src/app/api/bookings/[id]/route.ts` — `GET`, `PATCH` (reschedule / status), `DELETE`.
- `src/app/page.tsx`, `ServicesCatalog.tsx`, `BookingForm.tsx`, `BookingsManager.tsx`, `AdminPreview.tsx` — connected to live Neon data.

---

## Phase 4: Authentication & Authorization (Better Auth)

### What we learned
- **Authentication vs. Authorization:**
  - **Authentication** verifies *who* you are (email + password login).
  - **Authorization** checks *what* you are allowed to do (`CUSTOMER` vs `ADMIN`, or checking `booking.userId === session.user.id`).
- **Password hashing:** Better Auth hashes passwords one-way before storing them in the `Account` table — plain passwords are never saved.
- **Sessions & Cookies:** Logging in creates a `Session` row in Neon and sends a signed `HttpOnly` cookie to the browser so JavaScript cannot steal it.
- **Role safety (`input: false`):** We set `input: false` on `role` in `src/lib/auth.ts` so nobody can send `{ role: "ADMIN" }` during public signup.
- **Server-side checks:** Pages (`/bookings`, `/admin`) and API routes (`/api/bookings`, `/api/services` writes) verify `getServerSession()` on the server (`401` if not logged in, `403` if wrong role/owner).

### How data flows
`Browser (/login)` -> `POST /api/auth/sign-in/email` -> `Better Auth checks hashed password in Neon` -> `creates Session row + sets HttpOnly cookie` -> `subsequent requests automatically send cookie` -> `server verifies session & role`.

### Key files
- `prisma/schema.prisma` — added `Session`, `Account`, `Verification` tables and `emailVerified` / `image` on `User`.
- `src/lib/auth.ts` & `src/lib/auth-client.ts` — Better Auth server & browser helpers.
- `src/lib/session.ts` — `getServerSession()` helper for Server Components & API routes.
- `src/app/api/auth/[...all]/route.ts` — Better Auth catch-all API endpoint.
- `src/components/AuthForm.tsx`, `src/app/login/page.tsx`, `src/app/reset-password/page.tsx` — Sign In, Create Account, Forgot Password, and Reset Password UI.
- `src/components/Navbar.tsx` — session-aware user name, Sign Out, and admin-only Admin link.
- `src/app/bookings/page.tsx`, `src/app/admin/page.tsx`, `src/app/api/bookings/**`, `src/app/api/services/**` — protected by session, ownership, and role checks.
