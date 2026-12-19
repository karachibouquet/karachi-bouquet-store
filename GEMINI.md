# Karachi Bouquet Storefront — Project Context (`GEMINI.md`)

> Auto-loaded by Antigravity at the start of every Local and Remote session so project context persists even if chat history resets.

## Overview
- **Repository:** `karachibouquet/karachi-bouquet-store` (default branch: `main`)
- **Product:** Luxury gifting e-commerce storefront for **Karachi Bouquet** — Money Bouquets (PKR 50, 100, 500, 1,000, 5,000), Chocolate Bouquets, Snack Bouquets, and Custom Occasion Gifts with same-day Karachi delivery and WhatsApp checkout.
- **Tech Stack:** Vanilla HTML/CSS/ES Modules bundled via **Vite 7** (Multi-Page App), **Supabase JS (`@supabase/supabase-js`)** for live catalog/auth/orders/admin, deployed on **Vercel** (`dist/` output, clean URLs).

## Key Files & Structure
- **Storefront Pages:** `index.html`, `product.html` (`/product` & `/product/<category-slug>`), `product-detail.html` (`/product/<category-slug>/<item-slug>`), `blog.html`, `blog-detail.html`, `about.html`, `contact.html`, `payment.html`, `shipping-policy.html`, `return-policy.html`, `privacy-policy.html`, `terms.html`, `auth.html`, `profile.html`, `404.html`
- **Admin Dashboard:** `admin.html`, `admin.js`, `admin-pro.js`, `admin-content.js`, `admin-pages.js`, `admin-categories.js`, `admin-blog-editor.js`, `admin-blog-cover.js`, `admin-image-studio.js`, `admin-integrations.js`, `admin-safe-delete.js`
- **Core Logic & Config:** `script.js`, `catalog.js`, `order-engine.js`, `store-config.js`, `theme-config.js`, `supabase-client.js`, `integrations.js`, `seo.config.js`, `vite.config.js`, `vercel.json`
- **SEO Build Script:** `scripts/generate-seo.mjs` (runs automatically during `npm run build` to generate static nested `/product/<category-slug>/<item-slug>` SEO pages, JSON-LD, `sitemap.xml`, and `robots.txt`)
- **Database Schema:** `supabase/migrations/` (6 SQL migrations covering core schema, shared categories, image metadata, promotions/delivery, blog cover metadata, and integrations)

## Commands
- Install dependencies: `npm install`
- Local dev server (port `4173`): `npm run dev`
- Production build + SEO generation: `npm run build`
- Preview build: `npm run preview`

## Required Environment Variables (`.env` / Vercel)
- `VITE_SITE_URL` — Production domain without trailing slash
- `VITE_WHATSAPP_NUMBER` — Digits-only WhatsApp number (e.g. `923001234567`)
- `VITE_SUPABASE_URL` (optional) — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` (optional) — Supabase anon/publishable key

## Current State & Workflow Notes
- Nested `/product/<category-slug>/<item-slug>` routing, unified `Roboto` typography with responsive `clamp()` headings, contained split hero, and continuous right-to-left `Featured Product` marquee.
- Always commit and push changes to `origin/main` after each work session and update this file whenever major features, routes, or migrations are added.
