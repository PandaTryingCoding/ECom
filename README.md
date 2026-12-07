# Janaya

A single-vendor clothes shop: storefront, cart, GST checkout, Razorpay, cash on delivery, customer orders, and an owner admin.

## Run it locally

Postgres is not required to be installed. This repo can start a local database:

```bash
npm install
npm run db:up
```

Leave that terminal open, then:

```bash
npm run db:setup
npm run dev
```

Open http://localhost:3000.

Without Clerk keys, sign in with the seeded accounts:

- Customer: Priya Shah
- Owner: the admin dashboard, sales charts, inventory, and settings

## Supabase and Clerk

Admin products, stock, orders, and settings are stored with Prisma. Set `DATABASE_URL` and `DIRECT_URL` in `.env` to the Supabase Postgres URIs, then run `npm run db:setup`. The shop and admin read those rows on each page load.

Clerk turns on when both `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` are set. Give the shop owner `{ "role": "admin" }` in Clerk public metadata. Point a webhook at `/api/webhooks/clerk`.

## Other services

Copy `.env.example` to `.env` and fill in:

- **Clerk** as above.
- **Razorpay** test keys for online payment. Point a webhook at `/api/webhooks/razorpay` for `payment.captured`. Checkout also verifies the payment signature on the server, so local payments can complete before the webhook arrives.
- **Cloudinary** for image uploads. You can also paste image URLs.
- **Resend** for order emails. Without a key, emails are skipped.

Cash on delivery works with no Razorpay keys.

If you already run Postgres in Docker, `docker compose up -d` uses the same connection string on port 5433. Do not run that and `npm run db:up` together.
