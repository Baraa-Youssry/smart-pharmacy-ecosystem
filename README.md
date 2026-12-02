# Smart Pharmacy Ecosystem

A web platform where **patients** search for a medicine and see which nearby pharmacies have it in stock (price, quantity, distance on a map), and **pharmacies** manage their own stock and confirm or reject reservations.

> **Important:** this version runs entirely on **mock data stored in the browser (localStorage)**. There is **no server and no real database**. It is a university demo. A real Express + PostgreSQL backend is planned future work — the code is structured so only `src/services/` would be replaced.

- **Market:** Egypt (prices in EGP)
- **Languages:** Arabic (RTL) + English, one toggle
- **Dark mode:** one toggle (Tailwind `dark` class on `<html>`)
- **Disclaimer:** the app shows *availability information only* — it is not medical advice.

## Tech stack

| Layer | Choice |
|-------|--------|
| UI | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS 3 (no separate CSS files) |
| Routing | React Router v6 |
| i18n | react-i18next (ar/en + `dir="rtl"`) |
| Maps | Leaflet + OpenStreetMap |
| Data | `src/services/*` async functions + `src/mock/*` seed, persisted in localStorage |
| Auth | Demo-only fake token in localStorage (roles: `patient`, `pharmacy`) |

No other runtime libraries (no axios, no react-query, no zustand).

## Project structure

```
client/
  src/
    app/           App routes, Layout (header + demo banner), ProtectedRoute
    components/    ThemeToggle, LanguageSwitcher, shared Loading/Empty/Error/Rx badge
    features/
      auth/        AuthContext (React Context), Login, Register pages
      medicines/   Home/Search, Availability page + map component
      reservations/ My reservations (patient)
      pharmacy/    Dashboard: StockPanel + IncomingPanel
    hooks/         useGeolocation (falls back to central Cairo)
    i18n/          i18next setup + ar/en translation files
    lib/           haversine distance util
    mock/          typed seed data (20 medicines, 6 pharmacies, demo users)
    services/      THE ONLY code that touches data (swap this for a real API later)
```

## Run locally

Requirements: Node.js 20+ and npm.

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

Other useful commands:

```bash
npm run build      # type-check + production build
npm run typecheck  # TypeScript only
```

## Demo logins

| Role | Email | Password |
|------|-------|----------|
| Patient | `patient@demo.com` | `Demo1234!` |
| Pharmacy | `pharmacy@demo.com` | `Demo1234!` |

You can also register a new account from the Register page (**demo only — do not use a real password**).

**Reset demo data:** click *Reset demo data* in the amber banner at the top of the page. It clears localStorage and reseeds the original mock data.

## How the mock data layer works

1. On first load, `src/services/db.ts` seeds `src/mock/seed.ts` into `localStorage`.
2. Every page calls functions in `src/services/*` (e.g. `searchMedicines`, `createReservation`). Pages **never** import mock data directly.
3. Each service call awaits ~300 ms so loading states are visible.
4. Business rules live in the services:
   - a reservation **snapshots `unit_price`** at creation time;
   - creating a reservation **checks stock and decrements it** so quantity never goes below zero;
   - pharmacy confirms/rejects; patient cancels;
   - **reject/cancel returns the quantity** to stock;
   - a pharmacy can only edit **its own** stock rows (checked by `ownerUserId`).
5. To add a real backend later: reimplement the same function signatures with `fetch` calls — pages stay unchanged.

## Deploy to Vercel

1. Push this repository to GitHub (see commands below).
2. Go to https://vercel.com → **Add New → Project** → import your repo.
3. Set **Root Directory** to `client` (click *Browse* / change it).
4. Framework preset: **Vite** (Vercel detects it automatically).
5. **No environment variables** are needed (the app is fully client-side).
6. Click **Deploy**. Vercel runs `npm run build` and serves the static files.
7. `client/vercel.json` contains the SPA rewrite so React Router deep links work.

Push commands (run in the project root):

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

## Planned future work

- Real backend: Express + TypeScript + PostgreSQL (users, pharmacies, medicines, stock, reservations), bcryptjs password hashing, JWT auth.
- Replace `src/services/*` with `fetch` calls to that API.
- Optional: prescription OCR (Tesseract.js in the browser).
