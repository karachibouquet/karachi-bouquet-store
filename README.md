# Karachi Bouquet — Luxury Gifting Storefront

Handcrafted **Money Bouquets** (PKR 50, 100, 500, 1,000 & 5,000 notes), **Chocolate Bouquets**, **Snack Bouquets**, and **Custom Occasion Gifts** delivered same-day across Karachi with instant WhatsApp ordering.

## Highlights

- **Brand System**: Deep Forest Emerald (`#0F3D2E`), Antique Gold (`#B88A44`), Blush Rose (`#C96A7B`), Warm Cream (`#FAF7F2`), and Charcoal (`#1B2420`) with `Playfair Display` editorial headings, `Plus Jakarta Sans` / `Roboto` UI typography, and `tabular-nums` for PKR currency.
- **Multi-Page Architecture (Vite MPA + Vercel Clean URLs)**:
  - `/` (`index.html`) — Hero, Featured Categories, Best-Selling Bouquets, Lookbook Gallery, Karachi Trust Badges, WhatsApp Order Preview, FAQs.
  - `/categories` (`categories.html`) — Full Categories Directory (Money Bouquets, Chocolate Bouquets, Snack Bouquets, Custom & Occasion Gifts).
  - `/category?slug=<slug>` & `/category/:slug` (`category.html`) — Dynamic category filtering by PKR denomination, price band, and sort order.
  - `/product?slug=<slug>` & `/products/:slug` (`product.html`) — Gallery, live PKR denomination & note-count cash breakdown, gift card message, Karachi delivery area fee calculator, and structured WhatsApp checkout payload.
  - `/products`, `/blog`, `/about`, `/contact`, `/payment`, `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms`, `/auth`, `/profile`, `/admin`.
- **Automated SEO Generation**: `npm run build` runs Vite MPA bundling followed by `scripts/generate-seo.mjs` to generate pre-rendered category, product, and journal SEO pages, JSON-LD (`Florist`, `Product` in PKR, `BlogPosting`, `BreadcrumbList`), `sitemap.xml`, and `robots.txt`.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Vercel Environment Variables

Configure these in **Vercel Project Settings → Environment Variables**:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_SITE_URL` | Yes | Production domain without trailing slash (e.g. `https://karachibouquet.com`) |
| `VITE_WHATSAPP_NUMBER` | Yes | Public Karachi Bouquet WhatsApp number in international digits-only format (e.g. `923001234567`) |
| `VITE_SUPABASE_URL` | Optional | Supabase project URL for live catalog, customer accounts, orders, and admin dashboard |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Optional | Supabase publishable/anon key |

## Supabase Migrations

Apply the SQL migrations in `supabase/migrations/` in chronological order to initialize the production schema, RLS policies, storage buckets (`product-media`, `blog-media`, `payment-slips`), and integrations table.
