# BazaarHub

A small multi-vendor marketplace with three roles: **buyer, seller and admin**. The main demo product is a divan bed with colour, size, storage, headboard and base options, an optional assembly add-on and a price that updates as you choose.

## Tech stack

| Part | Choice |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB Atlas with Mongoose |
| Login | JWT and bcryptjs |
| Images | Cloudinary |
| AI | Groq vision model, called from the backend only |
| Mobile | The same web app as an installable PWA |

## Live links

Not available at the moment. See [STATUS.md](STATUS.md).

## Run locally

You need Node.js 20 or newer, a MongoDB Atlas database, a Cloudinary account and (for the AI button) a Groq API key.

### 1. Database setup

1. Create a free cluster on MongoDB Atlas.
2. Add a database user and allow your IP address under **Network Access**.
3. Copy the connection string and use `bazaarhub` as the database name.

If your network cannot resolve `mongodb+srv://` addresses, use the standard `mongodb://` connection string that lists the hosts.

### 2. Backend

```bash
cd backend
copy .env.example .env     # macOS/Linux: cp .env.example .env
npm install
npm run dev                # http://localhost:5000/api/health
```

### 3. Frontend

```bash
cd frontend
copy .env.example .env.local
npm install
npm run dev                # http://localhost:3000
```

### 4. Demo data

> **Warning:** this deletes every user, product, basket and order in the database first.

```bash
cd backend
npm run seed -- --reset
```

This creates four accounts, four products, one basket and one order, using placeholder pictures. To upload your own photos to Cloudinary, add the folder path after `--reset`. The expected file names are listed at the top of `backend/src/seed.ts`.

## Environment variables

| File | Variable | Meaning |
|---|---|---|
| `backend/.env` | `MONGODB_URI` | Database connection string |
| | `JWT_SECRET` | Long random text used to sign login tokens |
| | `FRONTEND_URL` | Frontend address, allowed by CORS |
| | `PORT` | Local backend port (5000) |
| | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image upload |
| | `GROQ_API_KEY` | AI photo description |
| | `GROQ_MODEL` | Optional. Leave empty for the default model |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` | Backend address ending in `/api`, no trailing slash |
| | `NEXT_PUBLIC_SITE_URL` | This website's address, used for share pictures |

## Test accounts

These exist after seeding. The password for all of them is `password123`.

| Role | Email |
|---|---|
| Buyer | `buyer@bazaarhub.test` |
| Seller ("Demo Seller") | `seller@bazaarhub.test` |
| Second seller | `seller2@bazaarhub.test` |
| Admin | `admin@bazaarhub.test` |

## What is done

- Sign up and log in, with role-based access checked on the server.
- Sellers add and edit products with up to 8 photos, option groups, price extras and add-ons.
- Buyers browse, search and filter by price, colour, size and category.
- Product page with gallery, colour swatches, live price and compare-at price.
- Basket with every chosen option. Different combinations are separate lines.
- Fake checkout (no payment) that creates one order per seller.
- Order status: New, Confirmed, Shipped, Delivered.
- Admin approves or blocks sellers, and approves or hides products.
- AI fills the title and description from a product photo.
- Responsive from 360px wide, and installable as a PWA.

The server calculates every price again when an item is added to the basket and at checkout.

## What is not done

Real payments, emails, delivery tracking, analytics, push notifications, stock control, reviews and wishlists are out of scope. Some buttons for these are visible and say the feature is not implemented. See [STATUS.md](STATUS.md) for known limits.

## Price examples (Prague Divan Bed)

Options not listed use the first choice.

| Combination | Total |
|---|---|
| Small Single, all defaults | £359.99 |
| Double 4FT6 + 4 Drawers | £589.99 |
| King 5FT + 2 Drawers Foot End + Reinforced Base | £574.99 |
| Super King 6FT + 2 Drawers Left Side + 54" Headboard + Assembly | £519.98 |
| Single 3FT + 2 Drawers Right Side + Assembly | £449.98 |

## Install the app on your phone (PWA)

Open the app from a deployed `https://` address. The service worker only runs in the production build.

**Android (Chrome):** open the address, tap the three dots menu, tap **Install app** (or **Add to Home screen**), then **Install**.

**iPhone (Safari):** open the address in Safari, tap **Share**, scroll down, tap **Add to Home Screen**, then **Add**.

Pages you have already opened can load without internet. Products, the basket and orders need a connection.
