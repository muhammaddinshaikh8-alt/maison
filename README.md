# Maison Élise — Luxury Women's Footwear Store

Next.js 16 (App Router, JavaScript) · Tailwind CSS 4 · MongoDB/Mongoose · Framer Motion · Recharts · Cloudinary · Zod + React Hook Form.

## Quick start

```bash
npm install
cp .env.example .env.local      # fill in MONGODB_URI and AUTH_SECRET at minimum
npm run seed                    # categories + settings + admin account (from ADMIN_EMAIL / ADMIN_PASSWORD)
npm run seed:demo               # OPTIONAL: sample products, a coupon and homepage content
npm run dev                     # http://localhost:3000   ·   admin: /admin
```

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string (Atlas or local) |
| `AUTH_SECRET` | yes | ≥ 32 random chars; signs session cookies (`openssl rand -base64 48`) |
| `NEXT_PUBLIC_SITE_URL` | yes (prod) | Canonical URL for SEO, sitemap and reset links |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for seeding | First admin account created by `npm run seed` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for image uploads | Product / category / banner images. Without them, upload buttons show a clear error |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | for password-reset email | Without SMTP, reset links are printed to the server console in development only |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | not yet used | Reserved for online payments (see "Not done yet") |

## What's included

**Storefront** – homepage (announcement bar, hero, collections, best sellers, new arrivals, categories, story, promos, testimonials, gallery, newsletter, footer), shop with DB-backed filters (category, price, size, colour, availability), sorting, search, pagination, quick view, product pages (gallery + zoom, size guide, stock-aware variant picker, reviews, related, recently viewed), cart drawer, coupon codes, guest + signed-in checkout (COD), order confirmation, content pages, `sitemap.xml`, `robots.txt`, Open Graph + JSON-LD.

**Accounts** – register, login/logout, forgot/reset password, profile, change password, address book, order history + tracking, wishlist (merged on sign-in).

**Admin (`/admin`)** – dashboard analytics (revenue, orders, customers, low stock, top sellers, 30-day / 12-month charts — all aggregated from the database), products (size × colour inventory, multi-image upload, sale price, flags, publish/draft), categories, orders (status workflow, payment status, tracking, cancel, printable invoice), customers (history, suspend), coupons, inventory (adjustments + audit history, low/out-of-stock), homepage content, subscribers (CSV export), contact inbox, store settings.

## Security notes
- Prices, discounts, shipping, tax and stock are always computed on the server; the client sends only variant IDs and quantities.
- Stock is reserved with atomic conditional updates; orders use an idempotency key so double-submits never create two orders.
- Passwords hashed with bcrypt (cost 12); sessions are HttpOnly JWT cookies; the user's role is re-read from the database on every admin request.
- All admin APIs are role-gated; all inputs validated with Zod and stripped of HTML.
- Rate limiting (login, register, checkout, forgot/reset password, review, contact, newsletter) is **in-memory per instance** and keys on `X-Forwarded-For`. Behind multiple instances, swap `lib/rate-limit.js` for a shared store (e.g. Redis/Upstash), and make sure your proxy overwrites `X-Forwarded-For`.
- Privacy and Terms pages are templates — have counsel review them before launch.

## Testing
`npm run test:e2e` runs an HTTP-level suite against a running server (`BASE=http://localhost:3000`). It expects a database seeded with `npm run seed:demo` and the admin credentials `admin@example.com / TestAdmin!2345`; run it only against a throw-away database because it creates orders and changes settings.

## Not done yet / known limits
- **Online payments** are not implemented: the option exists but is disabled in settings and rejected by the server. Wire your provider (e.g. Stripe Checkout + webhook that sets `paymentStatus`) in `services/orders.js` and `app/api/`.
- **No product photography is bundled.** Sample products show an elegant placeholder until you upload images in Admin → Products (needs Cloudinary).
- Transactional emails other than password reset (order confirmation, shipping updates) are not sent.
