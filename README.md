# BazaarHub — Multi-Category E-Commerce Marketplace

A modern Flipkart/Amazon-style e-commerce store built with **Next.js (App Router, TypeScript, Tailwind CSS)**, **Supabase (PostgreSQL + Auth + Storage + RLS)**, **Razorpay**, and **Vercel**.

Works **immediately in Demo Mode** (no API keys required to preview the storefront, cart, Razorpay simulation, and Admin Dashboard), and switches automatically to live Supabase & Razorpay once you add your keys.

---

## Features Included

- **Multi-category catalog:** Electronics, Fashion, Home & Kitchen, Appliances, Beauty & Care, Sports & Fitness, Books & Stationery, and Groceries — add *any* product type using flexible `JSONB` specifications and variants.
- **Full storefront:** Hero banner, category strip, Today's Deals, search with category selector, filters (category, price, rating), sorting, wishlist, product detail page with dynamic specifications table & pincode check.
- **Cart & Promo Codes:** Persistent cart, free delivery progress bar, server-validated coupons (`WELCOME10`, `FESTIVE500`, `SUPER200`).
- **Checkout & Razorpay:** Server-side price recalculation, Razorpay order creation (`/api/payments/razorpay/create-order`), HMAC-SHA256 signature verification (`/api/payments/razorpay/verify`), idempotent webhook handler (`/api/webhooks/razorpay`), plus Cash on Delivery (COD).
- **Customer Auth & Account:** Supabase email/password & Google OAuth (`/auth`), order history & wishlist (`/account`).
- **Admin Dashboard (`/admin`):** Sales KPIs, Add/Edit/Delete products with **dynamic specifications editor**, **Supabase Storage image upload**, order status manager, and coupons viewer.

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Connecting Live Supabase (Free Tier)

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste and run `supabase/schema.sql`.
3. Paste and run `supabase/seed.sql` to populate categories, sample products, and coupons.
4. Copy `.env.example` to `.env.local` and fill in your Supabase keys from **Project Settings → API**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
5. Sign up on `/auth`, then make yourself an admin in Supabase **SQL Editor**:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'YOUR_EMAIL@example.com';
   ```
   *(Sign out and sign back in so your JWT refreshes with the new admin role.)*

---

## Connecting Razorpay (Test Mode First)

1. Sign up at [razorpay.com](https://razorpay.com) and switch to **Test Mode**.
2. Go to **Settings → API Keys** and copy your Key ID & Secret into `.env.local`:
   ```env
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...
   ```
3. After deploying to Vercel, add a webhook pointing to:
   `https://YOUR_DOMAIN.vercel.app/api/webhooks/razorpay`
   with events `payment.captured`, `payment.failed`, `refund.processed`, and put the secret in `RAZORPAY_WEBHOOK_SECRET`.

---

## Deploying to Vercel

1. Push this repo to **GitHub**.
2. Import the repo in [vercel.com](https://vercel.com).
3. Add all variables from `.env.example` in **Project Settings → Environment Variables**.
4. Click **Deploy**!
