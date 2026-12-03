# BazaarHub

A small multi-vendor marketplace (buyer, seller, admin). Seeded shop name: "Demo Seller".

- `backend/`: Node.js + Express + TypeScript + MongoDB (Mongoose)
- `frontend/`: Next.js (App Router) + TypeScript + Tailwind + shadcn/ui

## Run locally

Backend:

```bash
cd backend
copy .env.example .env     # then fill in MONGODB_URI and JWT_SECRET
npm install
npm run dev                # http://localhost:5000/api/health
```

Frontend:

```bash
cd frontend
copy .env.example .env.local
npm install
npm run dev                # http://localhost:3000
```

## Install the app on your phone (PWA)

BazaarHub is a Progressive Web App: the same website, installable like an app. It uses the same backend and database.
It must be opened from the deployed `https://` address (the service worker only runs in the production build).

### Android (Chrome)

1. Open the BazaarHub web address in Chrome.
2. Tap the three dots menu (top right).
3. Tap **Install app** (or **Add to Home screen**), then **Install**.
4. BazaarHub appears on your home screen and opens full screen, without the browser bar.

### iPhone (Safari)

1. Open the BazaarHub web address in **Safari** (other browsers on iPhone cannot install apps).
2. Tap the **Share** button (the square with an arrow, at the bottom).
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add**. BazaarHub appears on your home screen and opens full screen.

The pages you opened before (for example the home page and login) also open without internet.
Products, the cart and orders still need a connection, because they come from the backend.

The full README (test accounts, status) is written in the last phase.
