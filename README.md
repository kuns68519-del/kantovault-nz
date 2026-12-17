# KantoVault NZ

Aotearoa's online storefront for **Daikin heat pumps & air conditioning** — split system heat pumps, multi-split systems and VRV outdoor units — sold **supply only** and delivered nationwide from Auckland.

## Highlights
- **Daikin Catalogue**: 50 brand-new Daikin products (Alira X, Cora, Lite, DTXF-T, floor standing, XL Premium, multi-split outdoor/indoor units and VRV IV-S outdoor units), generated into `src/products.ts`.
- **30% Off Sale**: `priceNzd` is the selling price (already 30% off) and is used for cart, checkout, JSON-LD and the Merchant Center feed. `compareAtNzd` (regular price) is shown struck-through on the website only.
- **Supply Only**: installation is not included; units must be installed by a licensed refrigeration/air-conditioning technician and electrician.
- **New Zealand Storefront**: All prices in NZD (not GST-registered — no GST charged), free tracked NZ delivery on orders NZ$100+ (`NZ$10` flat under `NZ$100`), card payments via Stripe Checkout (session created by the separate admin API at `STORE_CONFIG.adminApiUrl`, which validates prices against the build-time `checkout-catalog.json`).
- **Tech Stack**: React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons, plus build-time SEO, static product pages with JSON-LD, sitemap and Google Merchant Center XML feed generation (`merchant-feed.xml`, brand + MPN identifiers).
