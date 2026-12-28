import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { PRODUCTS } from './src/products';
import { STORE_CONFIG } from './src/storeConfig';
import { COLLECTIONS, ALL_APPLIANCES_PATH } from './src/collections';
import { groupForProduct, matchesGroupFilter } from './src/productUtils';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function kantovaultGmcSeoPlugin(): Plugin {
  return {
    name: 'kantovault-gmc-seo',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const templatePath = path.join(distDir, 'index.html');
      if (!fs.existsSync(templatePath)) return;

      const templateHtml = fs.readFileSync(templatePath, 'utf8');
      const base = STORE_CONFIG.domain;

      const injectHead = (
        title: string,
        description: string,
        canonicalUrl: string,
        extraHead = ''
      ): string => {
        let html = templateHtml.replace(
          /<title>[\s\S]*?<\/title>/,
          `<title>${escapeHtml(title)}</title>`
        );
        html = html.replace(
          /<meta\s+name="description"[\s\S]*?\/>/,
          `<meta name="description" content="${escapeHtml(description)}" />`
        );
        const headTags = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n    ${extraHead}`;
        return html.replace('</head>', `    ${headTags}\n  </head>`);
      };

      // 0. Inject Organization + WebSite JSON-LD & canonical URL onto root index.html
      const orgJsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${base}/#organization`,
            name: STORE_CONFIG.storeName,
            alternateName: STORE_CONFIG.legalName,
            url: `${base}/`,
            email: STORE_CONFIG.supportEmail,
            address: {
              '@type': 'PostalAddress',
              streetAddress: STORE_CONFIG.address.street,
              addressLocality: STORE_CONFIG.address.city,
              addressRegion: STORE_CONFIG.address.region,
              postalCode: STORE_CONFIG.address.postcode,
              addressCountry: STORE_CONFIG.address.countryCode,
            },
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'customer support',
              email: STORE_CONFIG.supportEmail,
              url: `${base}/contact`,
              areaServed: STORE_CONFIG.address.countryCode,
              availableLanguage: 'en-NZ',
            },
          },
          {
            '@type': 'WebSite',
            '@id': `${base}/#website`,
            url: `${base}/`,
            name: STORE_CONFIG.storeName,
            publisher: { '@id': `${base}/#organization` },
          },
        ],
      };

      const homeTitle = STORE_CONFIG.homeTitle;
      const homeDescription = STORE_CONFIG.homeDescription;
      const ogProduct = PRODUCTS.find((p) => p.id === 'kv-ha-bosch-kin86add0-fridge-freezer') ?? PRODUCTS[0];
      const ogImage = `${base}${ogProduct.imageUrl}`;

      const homeExtraHead = [
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${escapeHtml(STORE_CONFIG.storeName)}" />`,
        `<meta property="og:title" content="${escapeHtml(homeTitle)}" />`,
        `<meta property="og:description" content="${escapeHtml(homeDescription)}" />`,
        `<meta property="og:url" content="${escapeHtml(base)}/" />`,
        `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
        `<script id="org-jsonld" type="application/ld+json">${JSON.stringify(orgJsonLd).replace(/</g, '\\u003c')}</script>`,
      ].join('\n    ');

      fs.writeFileSync(
        templatePath,
        injectHead(homeTitle, homeDescription, `${base}/`, homeExtraHead),
        'utf8'
      );

      // 1. Static crawlable HTML + JSON-LD for every product landing page
      const buildOffer = (
        offerUrl: string,
        priceNzd: number,
        shippingRate: string,
        inStock: boolean
      ) => ({
        '@type': 'Offer',
        url: offerUrl,
        priceCurrency: STORE_CONFIG.shipping.currency,
        price: `${priceNzd}.00`,
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', name: STORE_CONFIG.storeName },
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: shippingRate,
            currency: STORE_CONFIG.shipping.currency,
          },
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: STORE_CONFIG.address.countryCode,
          },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: {
              '@type': 'QuantitativeValue',
              minValue: STORE_CONFIG.shipping.handlingDaysMin,
              maxValue: STORE_CONFIG.shipping.handlingDaysMax,
              unitCode: 'DAY',
            },
            transitTime: {
              '@type': 'QuantitativeValue',
              minValue: STORE_CONFIG.shipping.transitDaysMin,
              maxValue: STORE_CONFIG.shipping.transitDaysMax,
              unitCode: 'DAY',
            },
          },
        },
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: STORE_CONFIG.address.countryCode,
          returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: STORE_CONFIG.returns.windowDays,
          returnMethod: 'https://schema.org/ReturnByMail',
          returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
          merchantReturnLink: `${base}/shipping-returns`,
        },
      });

      for (const product of PRODUCTS) {
        const canonicalUrl = `${base}/product/${product.id}`;
        const feedImages = product.feedGallery.map((img) => `${base}${img}`);
        const shippingRate =
          product.priceNzd >= STORE_CONFIG.shipping.freeThresholdNzd
            ? '0.00'
            : STORE_CONFIG.shipping.flatRateNzd.toFixed(2);

        const inStock = product.stock > 0;
        const jsonLd =
          product.variants && product.variants.length > 0
            ? {
                '@context': 'https://schema.org',
                '@type': 'ProductGroup',
                name: product.name,
                description: product.description,
                url: canonicalUrl,
                productGroupID: product.id,
                variesBy: ['https://schema.org/color'],
                brand: { '@type': 'Brand', name: product.brand },
                hasVariant: product.variants.map((v) => ({
                  '@type': 'Product',
                  name: `${product.name} — ${v.name}`,
                  sku: v.sku,
                  ...(v.sku ? { mpn: v.sku } : {}),
                  ...(v.gtin ? { gtin: v.gtin } : {}),
                  color: v.name,
                  image: v.feedGallery.map((img) => `${base}${img}`),
                  description: product.description,
                  brand: { '@type': 'Brand', name: product.brand },
                  category: product.googleCategory,
                  offers: buildOffer(
                    `${base}/product/${product.id}?color=${v.id}`,
                    product.priceNzd,
                    shippingRate,
                    inStock
                  ),
                })),
              }
            : {
                '@context': 'https://schema.org',
                '@type': 'Product',
                name: product.name,
                sku: product.sku,
                ...(product.mpn ? { mpn: product.mpn } : {}),
                ...(product.gtin ? { gtin: product.gtin } : {}),
                color: product.color,
                image: feedImages,
                description: product.description,
                brand: { '@type': 'Brand', name: product.brand },
                category: product.googleCategory,
                offers: buildOffer(canonicalUrl, product.priceNzd, shippingRate, inStock),
              };

        const ogAndLd = [
          `<meta property="og:type" content="product" />`,
          `<meta property="og:title" content="${escapeHtml(product.name)} — ${escapeHtml(STORE_CONFIG.storeName)}" />`,
          `<meta property="og:description" content="${escapeHtml(product.description)}" />`,
          `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
          `<meta property="og:image" content="${escapeHtml(feedImages[0])}" />`,
          `<meta property="product:price:amount" content="${product.priceNzd}.00" />`,
          `<meta property="product:price:currency" content="NZD" />`,
          `<script id="product-jsonld" type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
        ].join('\n    ');

        const pageHtml = injectHead(
          `${product.name} — ${STORE_CONFIG.storeName}`,
          product.description,
          canonicalUrl,
          ogAndLd
        );

        const outDir = path.join(distDir, 'product', product.id);
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), pageHtml, 'utf8');
      }

      // 2. Static about, policy & contact pages
      const policyPages = [
        {
          slug: 'about',
          title: `About Us — ${STORE_CONFIG.storeName}`,
          description: `Learn about ${STORE_CONFIG.legalName} in Grey Lynn, Auckland — independent New Zealand retailer of home appliances & smart home from leading brands, with nationwide NZ delivery and local customer care.`,
        },
        {
          slug: 'shipping-returns',
          title: `Shipping & Returns Policy — ${STORE_CONFIG.storeName}`,
          description: `Nationwide New Zealand delivery by tracked courier/freight (free on orders NZ$${STORE_CONFIG.shipping.freeThresholdNzd}+) from Auckland, and ${STORE_CONFIG.returns.windowDays}-day returns on unused, uninstalled items in original packaging.`,
        },
        {
          slug: 'privacy',
          title: `Privacy Policy — ${STORE_CONFIG.storeName}`,
          description: `Privacy Policy for ${STORE_CONFIG.legalName} under the New Zealand Privacy Act 2020.`,
        },
        {
          slug: 'terms',
          title: `Terms of Service — ${STORE_CONFIG.storeName}`,
          description: `Terms of Service, home appliance & smart home terms, transparent NZD sale pricing, secure card payments via Stripe, and NZ Consumer Guarantees Act notice for ${STORE_CONFIG.storeName}.`,
        },
        {
          slug: 'contact',
          title: `Contact Us & Auckland Studio — ${STORE_CONFIG.storeName}`,
          description: `Contact ${STORE_CONFIG.legalName} in Grey Lynn, Auckland by email at ${STORE_CONFIG.supportEmail}.`,
        },
      ];

      for (const page of policyPages) {
        const canonicalUrl = `${base}/${page.slug}`;
        const outDir = path.join(distDir, page.slug);
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(
          path.join(outDir, 'index.html'),
          injectHead(page.title, page.description, canonicalUrl),
          'utf8'
        );
      }

      // 2b. Category landing pages (/home-appliances + one page per category group, see src/collections.ts)
      const allAppliancesCollection = COLLECTIONS.find((c) => c.path === ALL_APPLIANCES_PATH);
      for (const c of COLLECTIONS) {
        const canonicalUrl = `${base}${c.path}`;
        const items = PRODUCTS.filter((p) => matchesGroupFilter(p, c.group));
        // Group pages sit under the all-appliances page in the breadcrumb trail
        const breadcrumbTrail = [
          { name: 'Home', item: `${base}/` },
          ...(c.group !== 'All' && allAppliancesCollection
            ? [{ name: allAppliancesCollection.title, item: `${base}${allAppliancesCollection.path}` }]
            : []),
          { name: c.title, item: canonicalUrl },
        ];
        const collectionJsonLd = {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: c.title,
          description: c.seoDescription,
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: STORE_CONFIG.storeName, url: `${base}/` },
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbTrail.map((b, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: b.name,
              item: b.item,
            })),
          },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: items.length,
            itemListElement: items.slice(0, 100).map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: `${base}/product/${p.id}`,
              name: p.name,
            })),
          },
        };
        const ogImage = items[0]
          ? `${base}${items[0].imageUrl.startsWith('/') ? '' : '/'}${items[0].imageUrl}`
          : `${base}/favicon.svg`;
        const extraHead = [
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="${escapeHtml(STORE_CONFIG.storeName)}" />`,
          `<meta property="og:title" content="${escapeHtml(c.seoTitle)}" />`,
          `<meta property="og:description" content="${escapeHtml(c.seoDescription)}" />`,
          `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
          `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
          `<script type="application/ld+json">${JSON.stringify(collectionJsonLd).replace(/</g, '\\u003c')}</script>`,
        ].join('\n    ');
        // Crawlable fallback content inside #root (replaced by the React app on load)
        const fallback = `<div id="root"><main style="max-width:960px;margin:0 auto;padding:32px 16px;font-family:sans-serif"><h1>${escapeHtml(c.title)}</h1><p>${escapeHtml(c.intro)}</p><ul>${items
          .slice(0, 100)
          .map((p) => `<li><a href="/product/${escapeHtml(p.id)}">${escapeHtml(p.name)}</a></li>`)
          .join('')}</ul></main></div>`;
        const html = injectHead(c.seoTitle, c.seoDescription, canonicalUrl, extraHead).replace(
          '<div id="root"></div>',
          fallback
        );
        const outDir = path.join(distDir, c.path.replace(/^\//, ''));
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
      }

      // 3. Google Merchant Center RSS 2.0 XML Product Feed (/merchant-feed.xml)
      // product_type: Home Appliances > {category group} > {sub-category}
      const productTypeFor = (p: (typeof PRODUCTS)[number]) => `Home Appliances > ${groupForProduct(p)} > ${p.category}`;
      const feedItems: string[] = [];
      for (const p of PRODUCTS) {
        const shippingFee =
          p.priceNzd >= STORE_CONFIG.shipping.freeThresholdNzd
            ? '0.00'
            : STORE_CONFIG.shipping.flatRateNzd.toFixed(2);
        const availability = p.stock > 0 ? 'in_stock' : 'out_of_stock';

        if (p.variants && p.variants.length > 0) {
          for (const v of p.variants) {
            const extraImgs = v.feedGallery
              .slice(1)
              .map(
                (img) => `      <g:additional_image_link>${escapeXml(`${base}${img}`)}</g:additional_image_link>`
              )
              .join('\n');

            feedItems.push(`    <item>
      <g:id>${escapeXml(`${p.id}-${v.id}`)}</g:id>
      <g:item_group_id>${escapeXml(p.id)}</g:item_group_id>
      <g:title>${escapeXml(`${p.name} — ${v.name}`)}</g:title>
      <g:description>${escapeXml(p.description)}</g:description>
      <g:link>${escapeXml(`${base}/product/${p.id}?color=${v.id}`)}</g:link>
      <g:image_link>${escapeXml(`${base}${v.feedGallery[0]}`)}</g:image_link>${extraImgs ? `\n${extraImgs}` : ''}
      <g:availability>${availability}</g:availability>
      <g:price>${p.priceNzd}.00 NZD</g:price>
      <g:condition>new</g:condition>
      <g:brand>${escapeXml(p.brand)}</g:brand>${v.sku ? `\n      <g:mpn>${escapeXml(v.sku)}</g:mpn>` : ''}${v.gtin ? `\n      <g:gtin>${escapeXml(v.gtin)}</g:gtin>` : ''}
      <g:color>${escapeXml(v.name)}</g:color>
      <g:google_product_category>${escapeXml(p.googleCategory)}</g:google_product_category>
      <g:product_type>${escapeXml(productTypeFor(p))}</g:product_type>
      <g:shipping>
        <g:country>NZ</g:country>
        <g:service>Tracked NZ Courier</g:service>
        <g:price>${shippingFee} NZD</g:price>
      </g:shipping>
    </item>`);
          }
        } else {
          const extraImgs = p.feedGallery
            .slice(1)
            .map(
              (img) => `      <g:additional_image_link>${escapeXml(`${base}${img}`)}</g:additional_image_link>`
            )
            .join('\n');

          feedItems.push(`    <item>
      <g:id>${escapeXml(p.id)}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${escapeXml(p.description)}</g:description>
      <g:link>${escapeXml(`${base}/product/${p.id}`)}</g:link>
      <g:image_link>${escapeXml(`${base}${p.feedGallery[0]}`)}</g:image_link>${extraImgs ? `\n${extraImgs}` : ''}
      <g:availability>${availability}</g:availability>
      <g:price>${p.priceNzd}.00 NZD</g:price>
      <g:condition>new</g:condition>
      <g:brand>${escapeXml(p.brand)}</g:brand>${p.mpn ? `\n      <g:mpn>${escapeXml(p.mpn)}</g:mpn>` : ''}${p.gtin ? `\n      <g:gtin>${escapeXml(p.gtin)}</g:gtin>` : ''}${p.color ? `\n      <g:color>${escapeXml(p.color)}</g:color>` : ''}
      <g:google_product_category>${escapeXml(p.googleCategory)}</g:google_product_category>
      <g:product_type>${escapeXml(productTypeFor(p))}</g:product_type>
      <g:shipping>
        <g:country>NZ</g:country>
        <g:service>Tracked NZ Courier</g:service>
        <g:price>${shippingFee} NZD</g:price>
      </g:shipping>
    </item>`);
        }
      }

      const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(STORE_CONFIG.storeName)} Product Feed</title>
    <link>${escapeXml(base)}</link>
    <description>Home appliances &amp; smart home — fridges &amp; freezers, kitchen appliances, vacuums, smart home &amp; security, and laundry &amp; air care — delivered nationwide in New Zealand from Auckland.</description>
${feedItems.join('\n')}
  </channel>
</rss>
`;
      fs.writeFileSync(path.join(distDir, 'merchant-feed.xml'), feedXml, 'utf8');

      // 3b. Server-side price list for the admin checkout API (never trust browser prices)
      const checkoutCatalog = {
        currency: STORE_CONFIG.shipping.currency,
        shipping: {
          freeThreshold: STORE_CONFIG.shipping.freeThresholdNzd,
          flatRate: STORE_CONFIG.shipping.flatRateNzd,
          label: STORE_CONFIG.shipping.carrier,
          minDays: STORE_CONFIG.shipping.transitDaysMin,
          maxDays: STORE_CONFIG.shipping.transitDaysMax,
        },
        // Order-level promotions applied by the checkout server (same rule as src/offer.ts)
        promotions: [
          {
            id: 'christmas-bundle-2026',
            name: STORE_CONFIG.christmasOffer.name,
            type: 'percent_min_items',
            percentOff: STORE_CONFIG.christmasOffer.percentOff,
            minItemPrice: STORE_CONFIG.christmasOffer.minItemPriceNzd,
            minItems: STORE_CONFIG.christmasOffer.minItems,
            start: STORE_CONFIG.christmasOffer.start,
            end: STORE_CONFIG.christmasOffer.end,
          },
        ],
        products: PRODUCTS.map((p) => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          price: p.priceNzd,
          image: `${base}${p.imageUrl}`,
          available: p.stock > 0,
          maxQty: p.stock,
          ...(p.variants && p.variants.length > 0
            ? {
                variants: p.variants.map((v) => ({
                  id: v.id,
                  name: v.name,
                  sku: v.sku,
                  image: `${base}${v.imageUrl}`,
                })),
              }
            : {}),
        })),
      };
      fs.writeFileSync(
        path.join(distDir, 'checkout-catalog.json'),
        JSON.stringify(checkoutCatalog, null, 2),
        'utf8'
      );

      // 4. Sitemap & robots.txt
      const urls = [
        `${base}/`,
        ...COLLECTIONS.map((c) => `${base}${c.path}`),
        ...policyPages.map((p) => `${base}/${p.slug}`),
        ...PRODUCTS.map((p) => `${base}/product/${p.id}`),
      ];
      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeXml(u)}</loc></url>`).join('\n')}
</urlset>
`;
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

      const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${base}/sitemap.xml\n`;
      fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), kantovaultGmcSeoPlugin()],
  build: {
    // Product catalogue data is bundled into the app; silence the default 500 kB warning.
    chunkSizeWarningLimit: 800,
  },
});
