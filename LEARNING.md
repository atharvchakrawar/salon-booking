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
