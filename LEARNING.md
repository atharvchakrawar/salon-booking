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
