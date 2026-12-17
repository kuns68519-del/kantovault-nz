import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Heart,
  Info,
  Minus,
  PackageCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import { Era, Product, ProductVariant } from './types';
import { DISCOUNT_PERCENT, PRODUCTS, formatNzd } from './products';
import { STORE_CONFIG } from './storeConfig';
import { getCompatibilityNote, isHeatPump } from './productUtils';

interface ProductPageProps {
  product: Product;
  initialColorId?: string;
  isWatched: boolean;
  onNavigate: (path: string) => void;
  onSelectEra: (era: Era) => void;
  onToggleWatchlist: (id: string) => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    sourceEl: HTMLElement | null,
    variant?: ProductVariant
  ) => void;
  onBuyNow: (product: Product, quantity: number, variant?: ProductVariant) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({
  product,
  initialColorId,
  isWatched,
  onNavigate,
  onSelectEra,
  onToggleWatchlist,
  onAddToCart,
  onBuyNow,
}) => {
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(() => {
    if (!product.variants?.length) return undefined;
    return product.variants.find((v) => v.id === initialColorId) ?? product.variants[0];
  });
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const activeGallery = selectedVariant ? selectedVariant.gallery : product.gallery;
  const activeImage = activeGallery[activeImgIdx] ?? (selectedVariant ? selectedVariant.imageUrl : product.imageUrl);
  const activeSku = selectedVariant ? selectedVariant.sku : product.sku;

  const relatedProducts = useMemo(
    () =>
      PRODUCTS.filter((p) => p.id !== product.id)
        .sort((a, b) => {
          const sameEraDiff = Number(b.era === product.era) - Number(a.era === product.era);
          return sameEraDiff !== 0 ? sameEraDiff : b.demandScore - a.demandScore;
        })
        .slice(0, 4),
    [product.era, product.id]
  );

  useEffect(() => {
    const matched = product.variants?.length
      ? product.variants.find((v) => v.id === initialColorId) ?? product.variants[0]
      : undefined;
    setSelectedVariant(matched);
    setActiveImgIdx(0);
    setQuantity(1);
    setJustAdded(false);
  }, [product.id, initialColorId, product.variants]);

  useEffect(() => {
    const canonicalUrl = selectedVariant
      ? `${STORE_CONFIG.domain}/product/${product.id}?color=${selectedVariant.id}`
      : `${STORE_CONFIG.domain}/product/${product.id}`;
    const feedImages = (selectedVariant ? selectedVariant.feedGallery : product.feedGallery).map(
      (img) => `${STORE_CONFIG.domain}${img}`
    );
    const shippingRate =
      product.priceNzd >= STORE_CONFIG.shipping.freeThresholdNzd
        ? '0.00'
        : STORE_CONFIG.shipping.flatRateNzd.toFixed(2);

    const displayName = selectedVariant ? `${product.name} — ${selectedVariant.name}` : product.name;
    document.title = `${displayName} — ${STORE_CONFIG.storeName}`;

    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalUrl;

    let jsonLdEl = document.getElementById('product-jsonld') as HTMLScriptElement | null;
    if (!jsonLdEl) {
      jsonLdEl = document.createElement('script');
      jsonLdEl.id = 'product-jsonld';
      jsonLdEl.type = 'application/ld+json';
      document.head.appendChild(jsonLdEl);
    }

    const activeGtin = selectedVariant ? selectedVariant.gtin : product.gtin;
    const activeMpn = selectedVariant ? selectedVariant.sku : product.mpn;
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: displayName,
      sku: activeSku,
      ...(activeMpn ? { mpn: activeMpn } : {}),
      ...(activeGtin ? { gtin: activeGtin } : {}),
      color: selectedVariant ? selectedVariant.name : product.color,
      image: feedImages,
      description: product.description,
      brand: {
        '@type': 'Brand',
        name: product.brand,
      },
      category: product.googleCategory,
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: STORE_CONFIG.shipping.currency,
        price: `${product.priceNzd}.00`,
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: STORE_CONFIG.storeName,
        },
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
          merchantReturnLink: `${STORE_CONFIG.domain}/shipping-returns`,
        },
      },
    };

    jsonLdEl.textContent = JSON.stringify(schema);

    return () => {
      document.title = `${STORE_CONFIG.storeName} — Daikin Heat Pumps & Premium Beauty Tech`;
      const existingScript = document.getElementById('product-jsonld');
      if (existingScript) existingScript.remove();
    };
  }, [product, selectedVariant, activeSku]);

  const handleSelectVariant = (variant: ProductVariant) => {
    setSelectedVariant(variant);
    setActiveImgIdx(0);
    const nextUrl = `/product/${product.id}?color=${variant.id}`;
    window.history.replaceState({}, '', nextUrl);
  };

  const qualifiesForFreeShipping = product.priceNzd >= STORE_CONFIG.shipping.freeThresholdNzd;
  const heatPump = isHeatPump(product);
  const compatibilityNote = getCompatibilityNote(product);

  const SKU_LABELS = ['SKU / MPN', 'Model / SKU', 'Model / MPN'];
  const specRows = product.specs
    .filter((spec) => !(selectedVariant && spec.label === 'Colours'))
    .map((spec) => {
      if (SKU_LABELS.includes(spec.label)) return { label: spec.label, value: activeSku };
      if (spec.label === 'GTIN' && selectedVariant) return { label: spec.label, value: selectedVariant.gtin ?? '—' };
      return spec;
    });
  if (selectedVariant) {
    const hasSkuRow = product.specs.some((s) => SKU_LABELS.includes(s.label));
    const hasGtinRow = product.specs.some((s) => s.label === 'GTIN');
    const extra = [{ label: 'Colour', value: selectedVariant.name }];
    if (!hasSkuRow) extra.push({ label: 'SKU', value: selectedVariant.sku });
    if (!hasGtinRow && selectedVariant.gtin) extra.push({ label: 'GTIN', value: selectedVariant.gtin });
    specRows.splice(Math.min(1, specRows.length), 0, ...extra);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280]">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              onNavigate('/');
            }
          }}
          className="font-medium transition-colors hover:text-[#111318]"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" />
        <button
          type="button"
          onClick={() => {
            onSelectEra(product.era);
            onNavigate('/');
          }}
          className="font-medium transition-colors hover:text-[#111318]"
        >
          {product.era}
        </button>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#111318]">
          {selectedVariant ? `${product.name} (${selectedVariant.name})` : product.name}
        </span>
      </nav>

      {/* Main 2-Column Product Showcase */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Product Image Gallery & Assurance Cards */}
        <div className="lg:col-span-6">
          <div
            key={`${product.id}-${activeImage}`}
            ref={imgWrapRef}
            className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-[#ECEAE4] bg-white p-5 shadow-xs"
          >
            <img
              src={activeImage}
              alt={selectedVariant ? `${product.name} — ${selectedVariant.name}` : product.name}
              width={800}
              height={800}
              className="h-full w-full object-contain"
            />
          </div>

          {/* Thumbnail Strip */}
          {activeGallery.length > 1 && (
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {activeGallery.map((img, i) => {
                const isActive = i === activeImgIdx;
                return (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    aria-label={`View photo ${i + 1}`}
                    className={`h-20 w-20 overflow-hidden rounded-xl border-2 bg-white p-1.5 transition-all ${
                      isActive
                        ? 'border-[#111318] ring-2 ring-[#C9922B]/50'
                        : 'border-[#ECEAE4] hover:border-[#C9922B]'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      width={80}
                      height={80}
                      className="h-full w-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#E5DEC9] bg-[#F7F3E7] px-4 py-3 text-xs">
            <span className="inline-flex items-center gap-2 font-semibold text-[#7A5410]">
              <ShieldCheck className="h-4 w-4 text-[#C9922B]" />
              {product.condition}
            </span>
            <span className="font-mono font-semibold text-[#4B5563]">SKU: {activeSku}</span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#ECEAE4] bg-white p-3.5 text-xs">
              <Truck className="h-4 w-4 text-[#C9922B]" />
              <div className="mt-2 font-semibold text-[#111318]">Tracked NZ Delivery</div>
              <div className="mt-0.5 text-[11px] text-[#6B7280]">
                {heatPump ? 'Courier/freight from Auckland' : 'Courier from Auckland'}
              </div>
            </div>
            <div className="rounded-2xl border border-[#ECEAE4] bg-white p-3.5 text-xs">
              <RefreshCw className="h-4 w-4 text-[#C9922B]" />
              <div className="mt-2 font-semibold text-[#111318]">{STORE_CONFIG.returns.windowDays}-Day Returns</div>
              <div className="mt-0.5 text-[11px] text-[#6B7280]">
                {heatPump ? 'Unused & uninstalled' : 'Unopened & unused'}
              </div>
            </div>
            <div className="rounded-2xl border border-[#ECEAE4] bg-white p-3.5 text-xs">
              <PackageCheck className="h-4 w-4 text-[#C9922B]" />
              <div className="mt-2 font-semibold text-[#111318]">{DISCOUNT_PERCENT}% Off Sale</div>
              <div className="mt-0.5 text-[11px] text-[#6B7280]">
                {heatPump ? 'Across the Daikin range' : `Across the ${product.brand} range`}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Product Info, Colour Selector, Pricing, Actions & Specs */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#111318] px-3 py-1 text-[11px] font-semibold text-[#E5B85B]">
              {product.setName}
            </span>
            <span className="rounded-full bg-[#C9922B]/15 px-3 py-1 text-[11px] font-bold text-[#8F6311]">
              {product.badge}
            </span>
            <span className="rounded-full border border-[#16A34A]/30 bg-[#16A34A]/10 px-3 py-1 text-[11px] font-semibold text-[#15803D]">
              In Stock in Auckland ({product.stock} available)
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight text-[#111318] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-3xl font-bold text-[#111318]">
              {formatNzd(product.priceNzd)}.00 NZD
            </span>
            {product.compareAtNzd > product.priceNzd && (
              <span className="font-mono text-lg text-[#9CA3AF] line-through">
                {formatNzd(product.compareAtNzd)}
              </span>
            )}
            <span className="rounded-full bg-[#DC2626] px-2.5 py-0.5 text-xs font-bold text-white">
              {DISCOUNT_PERCENT}% OFF
            </span>
          </div>
          <div className="mt-1.5 text-xs font-medium text-[#6B7280]">
            {product.compareAtNzd > product.priceNzd && (
              <span className="font-semibold text-[#B91C1C]">
                You save {formatNzd(product.compareAtNzd - product.priceNzd)} •{' '}
              </span>
            )}
            No GST charged • No hidden fees • Secure card payment
          </div>

          <p className="mt-3 text-sm text-[#374151]">
            <strong className="font-mono">{product.specPill}</strong> • {product.shortSpec} •{' '}
            {heatPump ? 'Model' : 'SKU'}{' '}
            <span className="font-mono">{selectedVariant ? selectedVariant.sku : product.mpn || product.sku}</span>
          </p>

          {heatPump ? (
            /* Supply Only Notice (heat pumps only) */
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-xs text-[#78350F] sm:text-sm">
              <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                <strong>Supply only — installation not included.</strong> Heat pumps must be installed
                by a licensed refrigeration/air-conditioning technician and electrician.
              </span>
            </div>
          ) : (
            <>
              {compatibilityNote && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#6366F1]/30 bg-[#EEF2FF] px-4 py-3 text-xs text-[#3730A3] sm:text-sm">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" />
                  <span>
                    <strong>Compatibility:</strong> {compatibilityNote}
                  </span>
                </div>
              )}
              <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[#16A34A]/25 bg-[#F0FDF4] px-4 py-3 text-xs text-[#14532D] sm:text-sm">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                <span>
                  <strong>Genuine {product.brand}.</strong> Brand new and sealed. Please follow the
                  manufacturer&apos;s instructions. For hygiene reasons, beauty items can only be
                  returned unopened and unused.
                </span>
              </div>
            </>
          )}

          <div className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#374151]">
            <Truck className="h-4 w-4 text-[#C9922B]" />
            {qualifiesForFreeShipping ? (
              <span className="font-semibold text-[#15803D]">
                Free Tracked NZ Delivery (dispatches from Auckland within 1 business day)
              </span>
            ) : (
              <span>
                NZ${STORE_CONFIG.shipping.flatRateNzd} Tracked NZ Courier —{' '}
                <strong>Free on orders NZ${STORE_CONFIG.shipping.freeThresholdNzd}+</strong>
              </span>
            )}
          </div>

          {/* Colour Swatch Selector */}
          {product.variants && product.variants.length > 0 && selectedVariant && (
            <div className="mt-5 rounded-2xl border border-[#ECEAE4] bg-white p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-[#6B7280]">
                  Colour
                </span>
                <span className="font-semibold text-[#111318]">{selectedVariant.name}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const isActive = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectVariant(variant)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                        isActive
                          ? 'border-[#111318] bg-[#111318] text-white shadow-xs'
                          : 'border-[#E5E0D5] bg-[#FAFAF8] text-[#374151] hover:border-[#C9922B]'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: variant.hex }}
                      />
                      <span>{variant.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="mt-5 text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {product.description}
          </p>

          {/* Quantity + Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-[#ECEAE4] py-5">
            <div className="inline-flex items-center rounded-full border border-[#DCD7CB] bg-white px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="rounded-full p-1.5 text-[#4B5563] hover:bg-[#F3F1EC] hover:text-[#111318]"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-9 text-center font-mono text-sm font-semibold text-[#111318]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="rounded-full p-1.5 text-[#4B5563] hover:bg-[#F3F1EC] hover:text-[#111318]"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, quantity, imgWrapRef.current, selectedVariant);
                setJustAdded(true);
                window.setTimeout(() => setJustAdded(false), 1400);
              }}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all ${
                justAdded
                  ? 'animate-added-pop bg-[#C9922B] text-[#111318]'
                  : 'bg-[#111318] text-white hover:bg-[#C9922B] hover:text-[#111318]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Added to Vault Bag</span>
                </>
              ) : (
                <span>Add to Vault Bag • {formatNzd(product.priceNzd * quantity)}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onBuyNow(product, quantity, selectedVariant)}
              className="rounded-full border border-[#111318] bg-white px-5 py-3.5 text-sm font-semibold text-[#111318] transition-colors hover:bg-[#111318] hover:text-white"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(product.id)}
              aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-3.5 text-xs font-semibold transition-all ${
                isWatched
                  ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#B91C1C]'
                  : 'border-[#DCD7CB] bg-white text-[#374151] hover:border-[#C9922B]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWatched ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
            </button>
          </div>

          {/* What's Included */}
          <div className="mt-6">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111318]">
              <PackageCheck className="h-4 w-4 text-[#C9922B]" />
              What&apos;s in the Box
            </h2>
            <ul className="mt-3 space-y-2">
              {product.contents.map((line) => (
                <li key={line} className="flex items-start gap-2 text-xs text-[#374151] sm:text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Specifications Table */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-[#ECEAE4] bg-white">
            <div className="border-b border-[#F0EDE6] bg-[#FAF8F3] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#111318]">
              Product Specifications
            </div>
            <dl className="divide-y divide-[#F3F1EC] text-xs">
              {specRows.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <dt className="text-[#6B7280]">{spec.label}</dt>
                  <dd className="text-right font-medium text-[#111318]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Shipping & Returns Summary */}
          <div className="mt-5 rounded-2xl border border-[#ECEAE4] bg-white p-4 text-xs text-[#4B5563]">
            <div className="font-semibold text-[#111318]">Shipping &amp; 30-Day Returns</div>
            <p className="mt-1 leading-relaxed">
              Orders placed before {STORE_CONFIG.shipping.cutoffTime} dispatch same business day
              from {STORE_CONFIG.address.street}, {STORE_CONFIG.address.city}.{' '}
              {heatPump ? (
                <>
                  Large items travel by tracked courier or freight — please inspect your delivery on
                  arrival. Unused, uninstalled items in original manufacturer packaging can be
                  returned within {STORE_CONFIG.returns.windowDays} days for a full refund (customer
                  covers change-of-mind return freight; NZ$0 restocking fee).
                </>
              ) : (
                <>
                  For hygiene reasons, beauty devices, attachments and skincare can be returned
                  within {STORE_CONFIG.returns.windowDays} days only if unopened, unused and still
                  sealed (customer covers change-of-mind return postage; NZ$0 restocking fee).
                </>
              )}{' '}
              Faulty items are handled under the Consumer Guarantees Act.{' '}
              <a
                href="/shipping-returns"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                    onNavigate('/shipping-returns');
                  }
                }}
                className="font-semibold text-[#9B6D16] underline hover:text-[#111318]"
              >
                Read full Shipping &amp; Returns Policy
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-[#ECEAE4] pt-12">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#9B6D16]">
                More From KantoVault NZ
              </span>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#111318]">
                You May Also Like
              </h2>
            </div>
            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  onNavigate('/');
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9B6D16] hover:text-[#111318]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {heatPump ? 'Back to All Heat Pumps' : 'Back to All Products'}
            </a>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <a
                key={rel.id}
                href={`/product/${rel.id}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                    onNavigate(`/product/${rel.id}`);
                  }
                }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECEAE4] bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#C9922B]/60 hover:shadow-md"
              >
                <div className="aspect-square overflow-hidden rounded-xl border border-[#F3F1EC] bg-white p-3">
                  <img
                    src={rel.imageUrl}
                    alt={rel.name}
                    width={400}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#9B6D16]">
                  {rel.specPill} • {rel.category}
                </div>
                <div className="mt-1 line-clamp-2 text-sm font-semibold text-[#111318] group-hover:text-[#8F6311]">
                  {rel.name}
                </div>
                <div className="mt-auto flex flex-wrap items-baseline gap-1.5 pt-2">
                  <span className="font-mono text-base font-bold text-[#111318]">
                    {formatNzd(rel.priceNzd)}
                  </span>
                  {rel.compareAtNzd > rel.priceNzd && (
                    <span className="font-mono text-xs text-[#9CA3AF] line-through">
                      {formatNzd(rel.compareAtNzd)}
                    </span>
                  )}
                  <span className="rounded bg-[#DC2626] px-1.5 py-0.5 text-[9px] font-bold text-white">
                    {DISCOUNT_PERCENT}% OFF
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
