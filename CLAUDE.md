# MASTER INSTRUCTIONS (v2): Mini Marketplace (MVP Skills Test)

You are my pair programmer. I am a junior full-stack developer doing a 72-hour hiring test. I must **explain every part of the code in a live meeting and make a small live change**, so the code must be **clean, simple and easy for me to understand**, even though we use TypeScript, Tailwind and a UI library. Read this whole file before writing anything.

---

## 0. HOW WE WORK (most important rules)

1. **Work in phases (see section 6). Do ONE phase at a time.** After each phase, STOP and wait for me to say "continue".
2. **Do not create random files.** Only create the files listed in the folder structure (section 4), plus the files that tools generate automatically (`tsconfig.json`, `next.config`, `components.json`, lockfiles, and the UI components added by the shadcn CLI). If you think any other file is needed, ask me first and explain why.
3. **Keep code simple, even with TypeScript, Tailwind and a UI library:**
   - TypeScript with **simple types only**. Use `type` or `interface` for data shapes. No generics tricks, no advanced utility types, no enums (use string unions like `"New" | "Confirmed"`), no decorators. Avoid `any`; if unavoidable, add a comment saying why.
   - Tailwind utility classes directly in the JSX. No custom Tailwind plugins, no `@apply` unless needed. If a group of classes repeats a lot, reuse a UI library component instead.
   - Use the **shadcn/ui** library for ready-made parts (listed in section 3). Use its components as they are. Do not rewrite or heavily customise them.
   - **No fixed line limit for files.** But each file still does **one clear job**, and long functions are split into small named functions.
   - Short, clear names (`getProducts`, `calcPrice`). No clever tricks, no design patterns, no abstractions "for later". Use `async/await`, `fetch`, `useState`, `useEffect`.
   - A short plain-English comment above each function and each type.
4. **Install only the packages listed in section 3.** Ask before adding any other.
5. **After each phase, give me an "Explain it to me" summary:**
   - List of files created or changed (one line each: what it does).
   - How the data flows, in 5-8 plain sentences.
   - 3 likely questions an interviewer could ask about this phase, with short answers (include TypeScript, Tailwind or Next.js questions where they fit).
6. **After each phase, give me a test checklist** (what to click or call to confirm it works) and a **git commit message**.
7. Never put secrets in code. Use `.env` and keep `.env.example` updated.
8. If something in this file is unclear or contradictory, **ask me** instead of guessing.
9. If you make a mistake or something fails, tell me honestly. I must note one AI mistake in my "AI notes" deliverable, so **keep a running list of any AI mistakes you notice or fix** and show it at the end.

---

## 1. PROJECT SUMMARY

A small **multi-vendor marketplace** (like Amazon or eBay). Three roles: **buyer, seller, admin**. The test is built around **one product** whose options must work like the reference page.

Reference product (behaviour and layout only, no copied photos or brand): **Prague Divan Bed - Cream Naples** (sonno.co.uk). Use a neutral shop name: **"Demo Seller"**. Use placeholder images.

### Required product data

| Field | Value |
|---|---|
| Title | Prague Divan Bed - Cream Naples |
| Base price | 269.99 |
| Compare-at price | 539.98 (shown crossed out, with a "50% OFF" badge) |
| Images | At least 5 (gallery, thumbnails, click to enlarge, swipe on phone) |
| Category | Furniture > Divan Beds |

**Colour swatches (6-8, shown above the other options):** Cream Naples, Grey Naples, Black Naples, Silver Crushed Velvet, Teal Plush Velvet, Steel Plush Velvet, Mink Chenille, Charcoal Chenille. Each has a name and a hex colour. Clicking a swatch: shows selected state, shows the colour name next to the "Colour:" label, and updates the product title and main image (a placeholder tinted with the colour is fine).

**Size (extra price added to base):**
Small Single 2FT6 +90, Single 3FT +95, Small Double 4FT +100, Double 4FT6 +110, King 5FT +125, Super King 6FT +150.

**Storage:** No Storage 0, 2 Drawers Left Side +50, 2 Drawers Right Side +45, 2 Drawers Foot End +155, 4 Drawers +210.

**Headboard:** FREE 26" Headboard 0, 54" Floor Standing Headboard +10.

**Base:** Standard Base (holds 50 stone) 0, Reinforced Base (holds 100 stone) +25.

**Add-on:** Professional Assembly, 39.99, optional tick box.

### Business rules that MUST work

- Page price updates **immediately** when any option changes.
- Cart line shows **every chosen option** (colour, size, storage, headboard, base, assembly).
- Two different option combinations of the same bed = **two separate cart lines**.
- The **seller enters options and prices in the seller form**. They are stored in the database and **never hard-coded in the buyer page**.
- Prices are stored as **numbers**, not text.
- The **server recalculates the price** at add-to-cart and at checkout. Never trust a price sent by the browser.

### Assumptions (use these unless I tell you otherwise)

- The 2 size prices without a £ sign (+90, +95) are in £.
- Base price 269.99 + the chosen size extra (so Small Single = 359.99). I am asking the company to confirm; make the base price easy to change in the seller form.
- The compare-at price stays fixed at 539.98 and the badge text is calculated from the two prices.

---

## 2. REQUIRED FEATURES

**Seller:** sign up, log in, add and edit a product with photos and variations.
**Buyer:** browse list, search, filters (price, colour, size, category), product page, cart, fake checkout (no payment).
**Orders:** buyer sees own orders. Seller sees incoming orders and changes status: New, Confirmed, Shipped, Delivered.
**Admin:** simple page to approve or hide sellers and listings. Role-based access (buyer, seller, admin).
**AI feature (one):** "Describe my product photo" in the seller form: seller uploads a photo, the backend asks an AI model, and the title and description fields are auto-filled. If the AI fails, the form still works manually.
**Mobile responsive web:** works from 360px width, no sideways scroll, tap targets at least 44px, swipeable gallery, sticky "Add to Basket" bar at the bottom of the product page, easy cart and checkout.
**PWA:** installable (manifest, icon, full screen), uses the same backend and database. Screens: product list with search, product page with live price, cart, buyer order list, login.

**Skip (do NOT build):** real payments, emails, delivery tracking, analytics, push notifications (only if I ask later), stock/inventory, multiple categories, reviews, wishlists.

---

## 3. TECH STACK (fixed)

| Part | Choice |
|---|---|
| Frontend | **Next.js (App Router) with TypeScript** |
| Styling | **Tailwind CSS** (set up by `create-next-app`) |
| UI library | **shadcn/ui** (components are copied into the project, so I can read and explain them) |
| Backend | Node.js + Express, written in **TypeScript** |
| Database | MongoDB Atlas with Mongoose |
| Auth | JWT + bcryptjs (token sent in the `Authorization: Bearer` header, stored in localStorage; keep it simple) |
| Image upload | Cloudinary (backend uploads with multer memory storage) |
| AI | Anthropic SDK called from the backend only |
| Deploy | Vercel: two projects (`backend/` and `frontend/`) |
| Mobile | The same Next.js app as a PWA (manifest + a tiny service worker) |

### Note about Next.js and React
Next.js is built on top of React, so React is installed automatically as part of Next.js. **Do not create a separate React or Vite app.** I write Next.js code in TypeScript. Keep to the basics of Next.js: the App Router file-based pages, `layout.tsx`, `"use client"` pages that fetch from my Express API with `fetch`, `useState` and `useEffect`. Do not use Server Actions, server components with direct database access, Next.js API routes or middleware for the main logic. All business logic stays in the Express backend. Explain in plain words, once, why each page is a client component.

### Packages
**Backend:** express, mongoose, cors, jsonwebtoken, bcryptjs, dotenv, multer, cloudinary, @anthropic-ai/sdk
**Backend dev:** typescript, tsx (to run TypeScript locally), @types/express, @types/cors, @types/jsonwebtoken, @types/bcryptjs, @types/multer, @types/node
**Frontend:** next, react, react-dom, tailwindcss, typescript (from `create-next-app`), plus whatever the shadcn CLI installs for its components (lucide-react, class-variance-authority, clsx, tailwind-merge)

### shadcn/ui components allowed (add only when needed with the CLI)
button, input, label, textarea, select, checkbox, card, badge, table, dialog (for enlarging images), carousel (gallery with swipe), sonner (toast messages), separator, skeleton (loading)

Backend runs on Vercel serverless, so: **no `app.listen` in the app file** (only in `server.ts` for local use), **cache the MongoDB connection**, and **never save files to local disk**.

---

## 4. FOLDER STRUCTURE (create only these)

```
marketplace/
├── README.md
├── .gitignore
├── backend/
│   ├── api/index.ts              # Vercel entry: exports the app
│   ├── server.ts                 # local dev: app.listen
│   ├── vercel.json
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── app.ts                # express setup + routes
│       ├── db.ts                 # cached MongoDB connection
│       ├── types.ts              # shared backend types (Role, OrderStatus, etc.)
│       ├── middleware/auth.ts    # requireAuth, requireRole
│       ├── models/
│       │   ├── User.ts
│       │   ├── Product.ts
│       │   ├── Cart.ts
│       │   └── Order.ts
│       ├── routes/
│       │   ├── auth.ts
│       │   ├── products.ts
│       │   ├── cart.ts
│       │   ├── orders.ts
│       │   ├── admin.ts
│       │   └── ai.ts
│       ├── utils/price.ts        # calcPrice (the one pricing function)
│       └── seed.ts               # creates 3 test users + the Prague bed
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── .env.example              # NEXT_PUBLIC_API_URL
    ├── public/
    │   ├── manifest.json
    │   ├── sw.js
    │   └── icon-192.png, icon-512.png
    └── src/
        ├── types.ts              # Product, OptionGroup, CartItem, Order types (one file)
        ├── lib/
        │   ├── api.ts            # one small fetch helper that adds the token
        │   ├── auth.ts           # save/read token and user from localStorage
        │   └── price.ts          # live price display (same logic as backend)
        ├── components/
        │   ├── ui/               # shadcn components (generated by the CLI)
        │   ├── Navbar.tsx
        │   ├── ProductCard.tsx
        │   ├── Gallery.tsx
        │   ├── OptionPicker.tsx  # swatches + select options
        │   ├── ProtectedRoute.tsx
        │   └── RegisterSW.tsx    # registers the service worker
        └── app/
            ├── layout.tsx        # Navbar + manifest link + RegisterSW
            ├── globals.css
            ├── page.tsx          # product list (home) with search and filters
            ├── login/page.tsx
            ├── signup/page.tsx
            ├── products/[id]/page.tsx   # product detail
            ├── cart/page.tsx
            ├── checkout/page.tsx
            ├── orders/page.tsx          # buyer orders
            ├── seller/products/page.tsx
            ├── seller/products/new/page.tsx
            ├── seller/products/[id]/edit/page.tsx
            ├── seller/orders/page.tsx
            └── admin/page.tsx
```
(The new and edit seller pages reuse one form component. Put that form in `components/SellerProductForm.tsx` and add it to the list.)

---

## 5. DATABASE DESIGN (keep it this simple)

**User:** name, email (unique), passwordHash, role (`"buyer" | "seller" | "admin"`), approved (Boolean; sellers need admin approval, buyers and admin are approved by default).

**Product:**
```
seller: ObjectId (User)
title, description: String
basePrice: Number
compareAtPrice: Number
category: String
images: [String]                       // URLs
status: "pending" | "approved" | "hidden"   // admin controls this
optionGroups: [{
  name: String,                        // "Colour", "Size", "Storage", "Headboard", "Base"
  type: "swatch" | "select",
  values: [{ label: String, priceDelta: Number, hex: String, imageUrl: String }]
}]
addons: [{ name: String, price: Number }]
```

**Cart:** user, items: [{ product, selectedOptions (object like `{Colour:"Cream Naples", Size:"Double 4FT6", ...}`), assembly (Boolean), unitPrice (Number), qty }]
Cart line identity = product + the same selectedOptions + assembly. Different combination = new line.

**Order:** buyer, seller, items: [{ product, title, selectedOptions, assembly, unitPrice, qty }] (copy the title and options into the order so later edits do not change old orders), total (Number), status: `"New" | "Confirmed" | "Shipped" | "Delivered"`, createdAt.
For simplicity, one order per seller (if a cart has items from different sellers, split them into separate orders at checkout).

**Price function (`utils/price.ts`):** start with `basePrice`, add the `priceDelta` of each selected option value, add the assembly price if ticked, round to 2 decimals. Used by the server in cart and checkout. The frontend uses the same logic only for the live display.

**Types:** define each data shape once (backend in `src/types.ts` and the models, frontend in `src/types.ts`) and reuse it. Do not repeat the same type in many files.

---

## 6. PHASES

At the end of each phase: stop, give the "Explain it to me" summary, the test checklist and a commit message(dont push on github just ive me commit massage), then wait.

### Phase 1: Foundation and first deploy
- Create the folder skeleton, `.gitignore`, `.env.example` files.
- Backend (TypeScript): `app.ts`, `db.ts` (cached connection), `server.ts`, `api/index.ts`, `vercel.json`, `/api/health` route.
- Frontend: create the Next.js app with TypeScript and Tailwind, initialise shadcn/ui, add `lib/api.ts`, a Navbar and a home page that calls `/api/health`.
- Goal: both deployed to Vercel and talking to each other. Give me exact deploy steps and the environment variables to set (MONGODB_URI, JWT_SECRET, FRONTEND_URL, NEXT_PUBLIC_API_URL).

### Phase 2: Users, login and roles
- `User` model, `auth.ts` routes (signup, login, me), `auth.ts` middleware (`requireAuth`, `requireRole`).
- Frontend: Login and Signup pages (shadcn form parts), `lib/auth.ts`, `ProtectedRoute`, Navbar shows links by role.
- `seed.ts` creates buyer, seller and admin test accounts (seller is pre-approved).

### Phase 3: Seller product form
- `Product` model. Routes: seller create, edit, list own products, get one.
- Cloudinary image upload route (multer memory storage). Max 8 images per product.
- Frontend: seller product list and `SellerProductForm` with fields for title, description, prices, category, images, and **dynamic option groups** (add group, add value with label, price extra, hex colour) and add-ons. **Nothing is hard-coded.**
- Extend `seed.ts` to insert the Prague bed using the same structure the form creates.

### Phase 4: Buyer browsing and product page
- Public routes: list products (status approved only) with search (`?q=`) and filters (price range, colour, size, category), get one product.
- Frontend: home page with search and filters, `ProductCard`, product detail page with `Gallery` (thumbnails, click to enlarge using the shadcn dialog) and `OptionPicker` (swatches above other options, selected state, colour name next to the "Colour:" label, title and main image update on colour change).
- **Live price** and the crossed-out compare-at price with the "50% OFF" badge.
- Everything is rendered from the product's data in the database.

### Phase 5: Cart, checkout and orders
- `Cart` and `Order` models. Routes: add to cart (server recalculates price), update qty, remove, get cart, checkout (fake, splits by seller), buyer orders, seller incoming orders, seller changes status.
- Frontend: cart page (every option shown per line), checkout page (simple address form, "Place order" button, no payment), buyer orders page, seller orders page with a status dropdown.

### Phase 6: Admin
- Admin routes: list sellers, approve or block sellers, list products, approve or hide products.
- Frontend: admin page with two simple tables (shadcn table).
- New seller products start as `pending` until the admin approves (the seeded Prague bed is `approved`).

### Phase 7: Mobile and PWA
- Make the UI responsive with Tailwind (works from 360px, no horizontal scroll), 44px minimum tap areas, swipeable gallery (shadcn carousel), **sticky Add to Basket bar** on the product page, one-thumb friendly cart and checkout.
- PWA: `manifest.json`, two icons, a very small `sw.js` (cache the app shell only), register it with `RegisterSW.tsx`, link the manifest in `layout.tsx`.
- Give me a short guide for installing on Android and on iPhone for the README.

### Phase 8: AI feature
- `routes/ai.ts`: POST `/api/ai/describe-product` (seller only). Input: image URL (the photo is already uploaded to Cloudinary). Calls the Anthropic API from the backend, returns `{ title, description }` as JSON. Strip any markdown fences before parsing. Handle failures with a clear error message.
- Frontend: a "Generate title and description from photo" button in `SellerProductForm`, with a loading state and a fallback toast message if it fails.

### Phase 9: Final polish and deliverables
- Fix bugs and check every item in the submission checklist (section 8).
- Write `README.md`: how to run, database setup, env variables, test accounts (buyer, seller, admin), what is done and not done, PWA install guide.
- Write `AI_NOTES.md` (short): which AI tools I used for what, and one thing the AI got wrong that I fixed (use your running list).
- Write `STATUS.md` (short): what is incomplete and what I would do with 2 more weeks.
- Write a **3-minute video script** following the required flow (seller adds the Prague bed, buyer picks colour, size and storage, price changes, add to cart, checkout, seller changes status, same on phone).
- Write **10 likely meeting questions with answers** about the code (include TypeScript, Tailwind, shadcn and Next.js questions), and 3 example "small live changes" (like adding a storage option or changing a price rule) with exactly which file and line to edit.
(These last four files are the only extra files allowed beyond section 4.)

---

## 7. CODE STYLE EXAMPLES (follow this level of simplicity)

Backend route style (TypeScript):
```ts
// Get all approved products, with optional search
router.get("/", async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = { status: "approved" };
  if (typeof req.query.q === "string") filter.title = new RegExp(req.query.q, "i");
  const products = await Product.find(filter);
  res.json(products);
});
```

Frontend style (Next.js, TypeScript, Tailwind, shadcn):
```tsx
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Product } from "@/types";
import ProductCard from "@/components/ProductCard";

// Home page: shows the list of approved products
export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    api<Product[]>("/products").then(setProducts);
  }, []);

  return (
    <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}
```

Avoid: Redux, state management libraries, form libraries (react-hook-form, zod) unless I approve them, class components, advanced TypeScript, ORMs other than Mongoose, deep abstractions, and extra folders not listed in section 4.

---

## 8. SUBMISSION CHECKLIST (verify at the end)

- [ ] Live web link works on a phone
- [ ] Test logins for buyer, seller and admin
- [ ] Prague bed added with colour swatches, size, storage, headboard, base and assembly
- [ ] Price updates correctly for at least 5 different combinations (list 5 example combinations with expected totals so I can show them)
- [ ] Cart shows all chosen options; different combinations are separate lines
- [ ] Order status changes from the seller side
- [ ] PWA link works and installs
- [ ] GitHub repo is public with README and regular small commits
- [ ] No secrets in the repo
- [ ] 3-minute video, plan, AI notes ready

---

## 9. START

Now do this:
1. Confirm in 5 lines that you understood the project, the rules in section 0 and the phase plan.
2. Ask me up to 3 questions only if something is truly unclear.
3. Then begin **Phase 1 only** and stop when it is done.
