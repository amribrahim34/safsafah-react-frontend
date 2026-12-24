# Safsafah — Bilingual Beauty Storefront (Next.js)

The customer-facing website for **Safsafah**, a skincare, haircare & beauty e-commerce store for Arabic and English markets. Built with the Next.js App Router, server-rendered for SEO, fully RTL-aware, and backed by the [Safsafah Laravel API](../safsafah-laravel).

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux-Toolkit-764ABC?logo=redux&logoColor=white)

---

## Highlights

- **Locale-prefixed routing (`/ar`, `/en`)** — middleware 301-redirects unlocalized URLs to the default locale (Arabic), strips trailing slashes so duplicate URLs never reach Google's index, and passes the locale to server components via an `x-locale` header.
- **SEO-first architecture** — server-rendered pages, canonical + hreflang tags, JSON-LD structured data (`OnlineStore`, `WebSite` with a catalog `SearchAction`, products, routines), dynamic sitemaps, `robots.ts`, and an `X-Robots-Tag: noindex` policy for utility and filtered pages.
- **Content-led landing pages** — dedicated pages for brands, categories, **active ingredients**, **skin concerns** and **routines**, plus a blog and eleven campaign landing pages (Vichy Normaderm, Cicaplast Baume B5, Dr. Althea 345, Beauty of Joseon, Tetra Glow, the **Karseell purple hair mask**, Anua azelaic acid serum, COSRX salicylic cleanser, Medicube Deep Vita C Pad, CeraVe Moisturising Cream and Bioderma Sébium Hydra).
- **Routines** — `/routines` hub with skin/hair, type and concern filters, and `/routine/[slug]` pages with the steps grouped into morning, evening and weekly extras, how-often / how-much / wait chips, warnings, Do/Don't lists, an FAQ and a one-tap **"add the whole routine to cart"**. Concern pages get a "Routines for this concern" strip and the quiz results show matching routines.
- **Skin & hair quiz** — a sticky mobile flow with a skin branch and a **hair branch**, auto-advance, a results screen with a profile card and matched products, and ranking from the backend when signed in. Guests never hit a login wall: the questions load publicly and answers are kept in `localStorage` (and saved to the profile when they sign in).
- **Full shopping flow** — catalog with multi-facet filters (category, brand, skin/hair type, concern, ingredient, price, sale, **in stock only**), product pages with an image/video gallery, lightbox, in-stock / out-of-stock state and a swipeable **similar products** carousel (ranked by the backend from shared category, concerns, ingredients and brand), cart (guest and logged-in), wishlist, promo codes (with a Remove button), **guest checkout**, order history with details and **parcel tracking**, saved addresses (add, edit, delete), and **account deletion** from My Account.
- **Product details that help buyers and search** — per-product FAQs, the GTIN, and short SEO titles and meta descriptions on Arabic pages; brand, category and type names are shown in both languages.
- **Accounts** — login, sign-up and forgot-password share one window (a centered modal on desktop, a bottom drawer on mobile); **Continue with Google**; a reset-password page; guests are never redirected away, they get a sign-in prompt in place.
- **Loyalty points** — the account page shows balance, EGP value, earn/spend rules and recent movements; at checkout signed-in shoppers can spend points (and see why they can't when the cart has a promo code or a discounted product).
- **Gift wheel** — a floating gift button opens a spin-to-win dialog; the code is saved as the pending promo and applied at the cart. The wheel never offers a used or expired code again.
- **Collaborator program** — a public `/collaborate` page and application form, plus a dashboard where an approved collaborator sees their code, commission rate, delivered-order earnings and payouts.
- **Share buttons** — one shared `ShareButtons` component (copy link, WhatsApp, Telegram, Facebook, X and the native share sheet on phones) on product, brand, category, ingredient, concern, routine and blog pages, with a GA4 `share` event.
- **Chat widget** — a floating WhatsApp / Messenger button with a welcome window; the typed message and current page link open `wa.me`. Numbers and page URLs come from the site settings.
- **Trust & policy pages** — supplier sourcing page ("how we choose suppliers"), shared trust signals on home, product, cart and checkout, a store-wide return policy, shipping policy (3–7 days) and a privacy policy that covers Google sign-in.
- **Analytics through Google Tag Manager** — the code only pushes GA4-style events to the `dataLayer` (`lib/analytics.ts`: `view_item`, `add_to_cart`, `view_cart`, `begin_checkout`, `add_shipping_info`, `purchase`, `sign_up`, `search`, `share`, …). GA4, Google Ads, Meta Pixel and TikTok Pixel are tags inside GTM — an importable container lives in [`gtm/`](gtm). `purchase` is de-duplicated per order and carries `user_data` (E.164 phone, first name); item ids use the backend SKU, matching the product feed. PostHog runs on the side, proxied through `/ingest` to avoid ad-blockers.
- **AI-agent readiness** — publishes [`llms.txt`](public/llms.txt), registers in-browser **WebMCP tools** (`search_products`, `get_product_details`, `get_catalog_filters`, `get_cart`, `add_to_cart`, `navigate_to_page`), exposes a read-only **remote MCP server** at `/api/mcp` (`search_products`, `get_product_details`, `get_store_info`) described by `/.well-known/mcp/server-card.json`, and answers `Accept: text/markdown` with a Markdown rendering of the page.
- **Performance tuning** — AVIF/WebP image pipeline with a 7-day image cache, product data served from Next's data cache, lazy-loaded lightbox / promo marquee / third-party widgets, streamed related products, legacy polyfills stripped, `standalone` output for slim deployments.
- **Back-in-stock alerts** — an unavailable product offers "Notify me when available": one tap when signed in, email (and optional mobile) for guests.
- **Sold-out products stay indexed** — they remain in the sitemap, keep their page (marked `OutOfStock` in JSON-LD) and are listed after available ones.
- **One brand spelling** — the Arabic name is always **صفصافة**; `tests/brand-spelling.test.mjs` fails on the old form.
- **One product card everywhere** — every product list (catalog, wishlist, home sections, routines, landing and blog pages) renders the same `ProductCard`, so a change is made once.

---

## Tech Stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, middleware, route handlers), React 19 |
| Language | TypeScript (no `any`, 0 lint errors) |
| Styling | Tailwind CSS 4, Typography plugin, Framer Motion, Swiper |
| State | Redux Toolkit (`auth`, `authModal`, `carts`, `products`, `wishlist`, `orders`, `addresses`, `beautyProfile` slices) |
| i18n | i18next with `ar` and `en` namespaced bundles; a server-safe `getFixedT` for server components |
| HTTP | Axios client with typed service modules and a server-side fetch layer |
| Validation / env | Zod, `@t3-oss/env-core` |
| Analytics | Google Tag Manager (dataLayer), PostHog (client + server) |
| Testing | Node's built-in test runner (`node --test`) |
| Deployment | `output: 'standalone'`, PM2 (`ecosystem.config.js`) |

---

## Architecture

```
Browser ──► Next.js middleware ──► app/[locale]/…  (Server Components + metadata)
              │ locale redirect        │
              │ trailing-slash 301     ├─ components/   (UI, client islands)
              │ Markdown negotiation   ├─ store/        (Redux Toolkit slices)
              │ x-locale / robots hdr  ├─ lib/api/      (Axios client + typed services)
                                       └─ lib/seo.ts    (canonical, hreflang, noindex rules)
                                                │
                                                ▼
                                   Laravel REST API  (/api/…)
```

```
app/
├── [locale]/          Pages: catalog, product, category, brand(s), ingredient(s), concern(s),
│                      routine(s), blog, cart, checkout, orders, account, skin-quiz, collaborate,
│                      collaborator, login/signup/forgot/reset-password, policies, landing/*
├── api/               Route handlers: mcp (MCP server), markdown, brands
├── sitemap*.xml/      Dynamic sitemaps: store, ingredients, concerns, routines
└── robots.ts
components/            header, footer, home, catalog, product_details, products, cart, orders, auth,
                       quiz, giftwheel, chat, share, trust, promo, landing, webmcp, ui …
store/slices/          Redux state per domain
lib/
├── api/               Axios client, services and server-side fetchers
├── seo.ts             SEO helpers (noindex rules, metadata)
├── analytics.ts       dataLayer helpers (pushEcommerce, GA4 events)
├── i18n-core.ts       Server-safe i18next instance (i18n.ts is the React-wired one)
├── webmcp.ts          WebMCP tool definitions for AI agents
├── routines*.ts       Routine normalizing, hub filters and add-to-cart helpers
└── sitemap-*.ts       Retrying, all-or-nothing sitemap fetching
locales/{ar,en}/       Translation bundles (common, catalog, productUi, landingShared, quiz, routines …)
gtm/                   Importable GTM container + setup steps
tests/                 Unit tests (quiz state, gift wheel, share, chat links, sitemap fetch, locale parity …)
types/                 Shared API and domain types
```

**Design notes**
- SEO-critical pages are rendered on the server; interactive pieces (cart, filters, quiz, wheel) are client components.
- Direction (`rtl`/`ltr`) is derived from the locale through a `useDir` hook and the root layout; locale codes live in `lib/locale-codes.ts`.
- The backend negotiates language through the `Accept-Language` header (`ar` / `en`).
- **Never serve a partial sitemap** — sitemap routes are `force-dynamic`, retry every page of every source, and answer `503` + `no-store` + `Retry-After` if anything still fails, rather than caching a half-empty file.
- Landing pages take price and availability from the backend and share their sections, SEO and cart logic; their copy sits in per-component `_data/*Copy.ts` files.
- UI text lives in locale files (a parity test checks that `ar` and `en` have the same keys and that every `t('group.key')` exists).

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
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Enables "Continue with Google" (the button is hidden when empty) |

```bash
npm run dev             # development server (add ?debug_dl=1 to print dataLayer pushes)
npm run build           # production build (webpack)
npm start               # serve the production build
npm run lint            # ESLint
npm test                # unit tests
npm run check:redirects # verify the redirect map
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
- GTM-driven analytics with a clean, tested dataLayer, plus performance tuning and deployment-ready builds
- Conversion features: guest checkout, loyalty points, gift wheel, collaborator links, routines
- Forward-looking features such as `llms.txt`, WebMCP tools, an MCP server and Markdown for agents
