# KantoVault NZ

**KantoVault NZ: Home Appliances & Smart Home, NZ-wide delivery from Auckland.**

Aotearoa's online storefront for home appliances and smart home tech — fridges & freezers, kitchen appliances, vacuums & floor care, smart home & security, and laundry & air care — delivered nationwide from Auckland.

## Highlights
- **Home Appliance Catalogue**: brand-new appliances and smart home products in `src/productsAppliances.ts` (exported with the store discount applied as `PRODUCTS` from `src/products.ts`).
- **Categories**: each product's sub-category (`ProductCategory`) belongs to one top-level category group (`CATEGORY_GROUPS` in `src/productUtils.ts`). Every group has a landing page defined in `src/collections.ts`:
  - `/home-appliances` (all appliances)
  - `/fridges-freezers` — Fridges & Freezers
  - `/kitchen-appliances` — Kitchen Machines, Microwaves, Air Fryers, Coffee Machines, Built-in Appliances
  - `/vacuums` — Vacuum Cleaners, Robot Vacuums
  - `/smart-home` — Smart Home & Audio, Computer Accessories, Lighting
  - `/laundry-air-care` — Laundry & Ironing, Air Treatment
- **10% Off Sale**: `priceNzd` is the selling price (regular price minus `DISCOUNT_PERCENT`) and is used for cart, checkout, JSON-LD and the Merchant Center feed. `compareAtNzd` (regular price) is shown struck-through on the website only.
- **European-specification models**: some appliances are European-spec models; listings ask buyers to check the plug type, voltage and specifications.
- **New Zealand Storefront**: All prices in NZD (not GST-registered — no GST charged), free tracked NZ delivery on orders NZ$100+ (`NZ$10` flat under `NZ$100`), card payments via Stripe Checkout (session created by the separate admin API at `STORE_CONFIG.adminApiUrl`, which validates prices against the build-time `checkout-catalog.json`).
- **Tech Stack**: React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons, plus build-time SEO (prerendered home, category, policy and product pages with JSON-LD), sitemap and Google Merchant Center XML feed generation (`merchant-feed.xml`, brand + MPN identifiers, `product_type` = `Home Appliances > {category group} > {sub-category}`).
- **Redirects**: `vercel.json` permanently redirects retired category and product URLs to `/home-appliances`.
