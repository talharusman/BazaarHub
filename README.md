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

The full README (test accounts, PWA install guide, status) is written in the last phase.
