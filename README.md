# Safsafah — Bilingual Beauty Storefront (Next.js)

The customer-facing website for **Safsafah**, a skincare & beauty e-commerce store for Arabic and English markets. Built with the Next.js App Router, server-rendered for SEO, fully RTL-aware, and backed by the [Safsafah Laravel API](../safsafah-laravel).

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux-Toolkit-764ABC?logo=redux&logoColor=white)

---

## Highlights

- **Locale-prefixed routing (`/ar`, `/en`)** — middleware 301-redirects unlocalized URLs to the default locale (Arabic), strips trailing slashes so duplicate URLs never reach Google's index, and passes the locale to server components via an `x-locale` header.
- **SEO-first architecture** — server-rendered pages, canonical + hreflang tags, JSON-LD structured data, dynamic sitemaps (store, ingredients, concerns), `robots.ts`, and an `X-Robots-Tag: noindex` policy for utility and filtered pages.
- **Content-led landing pages** — dedicated pages for brands, categories, **active ingredients** and **skin concerns**, plus a blog and campaign landing pages for featured products.
- **Personalization** — a skin quiz builds a beauty profile (skin type and concerns) that is synced to the backend.
- **Full shopping flow** — catalog with multi-facet filters (category, brand, skin type, concern, ingredient, price, sale), product pages with an image/video gallery and lightbox, cart (guest and logged-in), wishlist, promo codes, checkout, order history, saved addresses.
- **Analytics & marketing** — PostHog (proxied through `/ingest` to avoid ad-blockers), Google Tag Manager purchase events, Facebook Pixel page views.
- **AI-agent readiness** — publishes an [`llms.txt`](public/llms.txt) and registers **WebMCP tools** (`search_products`, `get_product_details`, `get_catalog_filters`, `get_cart`, `add_to_cart`, `navigate_to_page`) so in-browser AI agents can browse and shop through typed tool calls.
- **Performance tuning** — AVIF/WebP image pipeline, inlined critical CSS, legacy polyfills stripped from the client bundle, `standalone` output for slim deployments.

---

## Tech Stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, middleware, route handlers), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, Typography plugin, Framer Motion, Swiper |
| State | Redux Toolkit (`auth`, `carts`, `products`, `wishlist`, `orders`, `addresses`, `beautyProfile` slices) |
| i18n | i18next / react-i18next with `ar` and `en` resource bundles |
| HTTP | Axios client with typed service modules |
| Validation / env | Zod, `@t3-oss/env-core` |
| Analytics | PostHog (client + server), GTM, Facebook Pixel |
| Deployment | `output: 'standalone'`, PM2 (`ecosystem.config.js`) |

---

## Architecture

```
Browser ──► Next.js middleware ──► app/[locale]/…  (Server Components + metadata)
              │ locale redirect        │
              │ trailing-slash 301     ├─ components/   (UI, client islands)
              │ x-locale / robots hdr  ├─ store/        (Redux Toolkit slices)
                                       ├─ lib/api/      (Axios client + typed services)
                                       └─ lib/seo.ts    (canonical, hreflang, noindex rules)
                                                │
                                                ▼
                                   Laravel REST API  (/api/…)
```

```
app/
├── [locale]/          Pages: catalog, product, category, brand(s), ingredient(s),
│                      concern(s), blog, cart, checkout, orders, account, skin-quiz, landing/*
├── api/               Route handlers
├── sitemap*.xml/      Dynamic sitemap routes (store, ingredients, concerns)
└── robots.ts
components/            header, footer, home, catalog, product_details, cart, quiz, ui, webmcp …
store/slices/          Redux state per domain
lib/
├── api/               Axios client, services and server-side fetchers
├── seo.ts             SEO helpers (noindex rules, metadata)
├── i18n*.ts           Locale helpers
├── webmcp.ts          WebMCP tool definitions for AI agents
└── posthog-*.ts · gtmPurchase.ts · fbpixel.ts
locales/{ar,en}/       Translation bundles
types/                 Shared API and domain types
```

**Design notes**
- SEO-critical pages are rendered on the server; interactive pieces (cart, filters, quiz) are client components.
- Direction (`rtl`/`ltr`) is derived from the locale through a `useDir` hook and the root layout.
- The backend negotiates language through the `Accept-Language` header (`ar` / `en`).

---

## Getting Started

**Requirements:** Node 20+, a running Safsafah API.

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000  → redirects to /ar
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Laravel API base URL (e.g. `http://localhost:8000/api`) |
| `NEXT_PUBLIC_API_TIMEOUT` | Request timeout in ms |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL used for SEO and sitemaps |
| `NEXT_PUBLIC_APP_NAME` / `NEXT_PUBLIC_APP_ENV` | App metadata |

```bash
npm run dev        # development server
npm run build      # production build (webpack)
npm start          # serve the production build
npm run lint       # ESLint
```

### Deployment

Builds to Next.js `standalone` output and runs under PM2 on port 3010 (see [ecosystem.config.js](ecosystem.config.js)).

---

## Related repositories

- **Backend API** — Laravel 12 (`safsafah-laravel`)
- **Admin dashboard** — React + Vite (`safsafah-admin`)

## What this project demonstrates

- Production SEO engineering on the App Router (redirect policy, hreflang, sitemaps, structured data)
- Bilingual RTL/LTR UX with locale-aware routing and data
- Typed API layer and predictable global state with Redux Toolkit
- Analytics integration, performance tuning and deployment-ready builds
- Forward-looking features such as `llms.txt` and WebMCP agent tools
