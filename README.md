# Markaz frontend

Next.js 16 / React 19 / Tailwind CSS v4 storefront and admin dashboard for
the Markaz marketplace. The Express backend lives in `../backend` and listens
on port **8080** by default.

## Run locally

```bash
# 1. Backend (separate terminal, from ../backend)
npm install
cp .env.example .env   # fill in MongoDB, JWT and Cloudinary values
npm run dev            # or: node index.js

# 2. Frontend (this folder)
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. If `.env.local` is missing the frontend falls
back to `http://127.0.0.1:8080/api`, matching the backend default.

## Structure

- `app/` — routes only (storefront, auth, admin dashboard)
- `components/` — shared UI (navbar, footer, product card, home sections)
- `lib/api.js` — single API client: base URL, auth handling, asset URLs,
  cached public product fetch
- `lib/store.js` — cart / favorites / orders localStorage helpers + hooks

## Checks

```bash
npm run lint
npm run build
```

See `../CHANGES.md` for the UX/UI update and logic-bug fixes.
