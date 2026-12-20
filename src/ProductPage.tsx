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
import { getCompatibilityNote, isAppliance, isHeatPump } from './productUtils';
import { CHRISTMAS_OFFER, CHRISTMAS_OFFER_TEXT, isChristmasOfferProduct } from './offer';
import { Gift } from 'lucide-react';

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
  const appliance = isAppliance(product);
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
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="kv-label flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B6B6B]">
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
        <span className="font-medium text-[#111318]">
          {selectedVariant ? `${product.name} (${selectedVariant.name})` : product.name}
        </span>
      </nav>

      {/* Main 2-Column Product Showcase */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-16">
        {/* Left: Product Image Gallery & Assurance Cards */}
        <div className="lg:col-span-7">
          <div
            key={`${product.id}-${activeImage}`}
            ref={imgWrapRef}
            className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#F2F2F2] p-8 sm:aspect-square sm:p-12"
          >
            <img
              src={activeImage}
              alt={selectedVariant ? `${product.name} — ${selectedVariant.name}` : product.name}
              width={800}
              height={800}
              className="kv-media animate-fade-up h-full w-full object-contain"
            />
          </div>

          {/* Thumbnail Strip */}
          {activeGallery.length > 1 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {activeGallery.map((img, i) => {
                const isActive = i === activeImgIdx;
                return (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    aria-label={`View photo ${i + 1}`}
                    aria-pressed={isActive}
                    className={`h-20 w-20 overflow-hidden border bg-[#F2F2F2] p-1.5 transition-colors ${
                      isActive ? 'border-[#0B0B0C]' : 'border-transparent hover:border-[#9A9A9A]'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      width={80}
                      height={80}
                      className="kv-media h-full w-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between border border-[#E3E3E3] px-4 py-3 text-xs">
            <span className="kv-label inline-flex items-center gap-2 text-[11px] text-[#0B0B0C]">
              <ShieldCheck className="h-4 w-4 text-[#C9922B]" strokeWidth={1.5} />
              {product.condition}
            </span>
            <span className="font-mono text-[#6B6B6B]">SKU: {activeSku}</span>
          </div>

          <div className="mt-px grid gap-px bg-[#E3E3E3] sm:grid-cols-3">
            <div className="bg-[#F7F7F7] p-4 text-xs">
              <Truck className="h-4 w-4 text-[#9B6D16]" strokeWidth={1.5} />
              <div className="kv-label mt-3 text-[11px] text-[#0B0B0C]">Tracked NZ Delivery</div>
              <div className="mt-1 text-[12px] text-[#6B6B6B]">
                {heatPump ? 'Courier/freight from Auckland' : 'Courier from Auckland'}
              </div>
            </div>
            <div className="bg-[#F7F7F7] p-4 text-xs">
              <RefreshCw className="h-4 w-4 text-[#9B6D16]" strokeWidth={1.5} />
              <div className="kv-label mt-3 text-[11px] text-[#0B0B0C]">{STORE_CONFIG.returns.windowDays}-Day Returns</div>
              <div className="mt-1 text-[12px] text-[#6B6B6B]">
                {heatPump ? 'Unused & uninstalled' : 'Unopened & unused'}
              </div>
            </div>
            <div className="bg-[#F7F7F7] p-4 text-xs">
              <PackageCheck className="h-4 w-4 text-[#9B6D16]" strokeWidth={1.5} />
              <div className="kv-label mt-3 text-[11px] text-[#0B0B0C]">{DISCOUNT_PERCENT}% Off Sale</div>
              <div className="mt-1 text-[12px] text-[#6B6B6B]">
                {heatPump ? 'Across the Daikin range' : `Across the ${product.brand} range`}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Product Info, Colour Selector, Pricing, Actions & Specs */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex flex-wrap items-center gap-px">
            <span className="kv-label bg-[#0B0B0C] px-3 py-1.5 text-[11px] text-[#E5B85B]">
              {product.setName}
            </span>
            <span className="kv-label bg-[#EFE3C8] px-3 py-1.5 text-[11px] text-[#0B0B0C]">
              {product.badge}
            </span>
            <span className="kv-label px-3 py-1.5 text-[11px] text-[#15803D]">
              In Stock in Auckland ({product.stock} available)
            </span>
          </div>

          <p className="kv-label mt-5 text-[12px] text-[#6B6B6B]">{product.brand}</p>
          <h1 className="mt-2 text-[24px] uppercase leading-tight tracking-[0.05em] text-[#0B0B0C] sm:text-[30px]">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="kv-price text-[30px] text-[#0B0B0C]">
              {formatNzd(product.priceNzd)}.00 NZD
            </span>
            {product.compareAtNzd > product.priceNzd && (
              <span className="kv-price text-[18px] text-[#999999] line-through">
                {formatNzd(product.compareAtNzd)}
              </span>
            )}
            <span className="kv-label bg-[#0B0B0C] px-2.5 py-1 text-[11px] text-[#E5B85B]">
              {DISCOUNT_PERCENT}% Off
            </span>
          </div>
          <div className="mt-2 text-[13px] text-[#6B6B6B]">
            {product.compareAtNzd > product.priceNzd && (
              <span className="text-[#B91C1C]">
                You save {formatNzd(product.compareAtNzd - product.priceNzd)} ·{' '}
              </span>
            )}
            No hidden fees · Secure card payment
          </div>
          {isChristmasOfferProduct(product) && (
            <div className="mt-3 flex items-start gap-2 border border-[#C9922B]/40 bg-[#FBF6EC] px-3 py-2.5 text-[13px] text-[#0B0B0C]">
              <Gift className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" strokeWidth={1.75} />
              <span>
                <strong>Christmas offer:</strong> {CHRISTMAS_OFFER_TEXT}. Add another item priced{' '}
                {formatNzd(CHRISTMAS_OFFER.minItemPriceNzd)}+ to your bag and the discount applies automatically at checkout.
              </span>
            </div>
          )}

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
                  <strong>Genuine {product.brand}.</strong>{' '}
                  {appliance
                    ? 'Brand new in original packaging. Please follow the manufacturer\u2019s instructions, inspect your delivery on arrival and keep the packaging until you have checked the appliance.'
                    : 'Brand new and sealed. Please follow the manufacturer\u2019s instructions. For hygiene reasons, beauty items can only be returned unopened and unused.'}
                </span>
              </div>
            </>
          )}

          <div className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#374151]">
            <Truck className="h-4 w-4 text-[#C9922B]" />
            {qualifiesForFreeShipping ? (
              <span className="font-medium text-[#15803D]">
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
            <div className="mt-6 border-t border-[#E3E3E3] pt-5">
              <div className="flex items-center justify-between">
                <span className="kv-label text-[12px] text-[#6B6B6B]">Colour</span>
                <span className="text-[14px] text-[#0B0B0C]">{selectedVariant.name}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.variants.map((variant) => {
                  const isActive = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectVariant(variant)}
                      title={variant.name}
                      aria-label={`Colour: ${variant.name}`}
                      aria-pressed={isActive}
                      className={`h-8 w-8 rounded-full border transition-shadow ${
                        isActive ? 'border-[#0B0B0C] ring-1 ring-[#0B0B0C] ring-offset-2' : 'border-black/20 hover:border-[#0B0B0C]'
                      }`}
                      style={{ backgroundColor: variant.hex }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          <p className="mt-6 text-[15px] leading-relaxed text-[#3A3A3A]">
            {product.description}
          </p>

          {/* Quantity + Action Buttons */}
          <div className="mt-7 flex flex-wrap items-stretch gap-2">
            <div className="inline-flex h-12 items-center border border-[#0B0B0C]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-full w-11 items-center justify-center text-[#0B0B0C] hover:bg-[#F2F2F2]"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <span className="w-9 text-center text-[15px] text-[#0B0B0C]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="flex h-full w-11 items-center justify-center text-[#0B0B0C] hover:bg-[#F2F2F2]"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, quantity, imgWrapRef.current, selectedVariant);
                setJustAdded(true);
                window.setTimeout(() => setJustAdded(false), 1400);
              }}
              className={`kv-btn-solid h-12 flex-1 ${justAdded ? 'bg-[#C9922B] border-[#C9922B] text-[#0B0B0C]' : ''}`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <span>Add to Bag · {formatNzd(product.priceNzd * quantity)}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(product.id)}
              aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
              aria-pressed={isWatched}
              className={`flex h-12 w-12 items-center justify-center border transition-colors ${
                isWatched
                  ? 'border-[#DC2626] text-[#B91C1C]'
                  : 'border-[#0B0B0C] text-[#0B0B0C] hover:bg-[#F2F2F2]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWatched ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => onBuyNow(product, quantity, selectedVariant)}
              className="kv-btn-outline h-12 w-full"
            >
              Buy Now
            </button>
          </div>

          {/* What's Included */}
          <div className="mt-8 border-t border-[#0B0B0C] pt-5">
            <h2 className="kv-label flex items-center gap-2 text-[13px] text-[#0B0B0C]">
              <PackageCheck className="h-4 w-4 text-[#9B6D16]" strokeWidth={1.5} />
              What&apos;s in the Box
            </h2>
            <ul className="mt-4 space-y-2">
              {product.contents.map((line) => (
                <li key={line} className="flex items-start gap-2 text-[14px] text-[#3A3A3A]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9B6D16]" strokeWidth={1.5} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Specifications Table */}
          <div className="mt-8 border border-[#E3E3E3]">
            <div className="kv-label border-b border-[#E3E3E3] bg-[#F7F7F7] px-4 py-3 text-[12px] text-[#0B0B0C]">
              Product Specifications
            </div>
            <dl className="divide-y divide-[#E3E3E3] text-[13px]">
              {specRows.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-[#6B6B6B]">{spec.label}</dt>
                  <dd className="text-right text-[#0B0B0C]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Shipping & Returns Summary */}
          <div className="mt-5 rounded-2xl border border-[#E3E3E3] bg-white p-4 text-xs text-[#4B5563]">
            <div className="font-medium text-[#111318]">Shipping &amp; 30-Day Returns</div>
            <p className="mt-1 leading-relaxed">
              Orders placed before {STORE_CONFIG.shipping.cutoffTime} dispatch same business day
              from {STORE_CONFIG.address.street}, {STORE_CONFIG.address.city}.{' '}
              {heatPump || appliance ? (
                <>
                  Large items travel by tracked courier or freight — please inspect your delivery on
                  arrival. Unused{heatPump ? ', uninstalled' : ''} items in original manufacturer packaging can be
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
                className="font-medium text-[#9B6D16] underline hover:text-[#111318]"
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
        <section className="mt-20 border-t border-[#E3E3E3] pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="kv-label text-[12px] text-[#9B6D16]">More From KantoVault NZ</span>
              <h2 className="mt-2 text-[24px] uppercase tracking-[0.06em] text-[#0B0B0C] sm:text-[28px]">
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
              className="kv-label inline-flex items-center gap-1.5 border-b border-[#0B0B0C] pb-1 text-[11px] text-[#0B0B0C] hover:text-[#9B6D16]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              {heatPump ? 'Back to All Heat Pumps' : 'Back to All Products'}
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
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
                className="group flex flex-col bg-[#F2F2F2] text-center"
              >
                <div className="relative aspect-[4/5] overflow-hidden px-6 pb-3 pt-10">
                  <span className="kv-label absolute left-1/2 top-0 -translate-x-1/2 bg-[#0B0B0C] px-3 py-1.5 text-[10px] text-[#E5B85B]">
                    {DISCOUNT_PERCENT}% Off
                  </span>
                  <img
                    src={rel.imageUrl}
                    alt={rel.name}
                    width={400}
                    height={500}
                    loading="lazy"
                    className="kv-media h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 flex-col px-4 pb-5">
                  <div className="kv-label truncate text-[11px] text-[#6B6B6B]">
                    {rel.brand} · {rel.category}
                  </div>
                  <div className="mt-2 line-clamp-2 text-[14px] uppercase leading-5 tracking-[0.04em] text-[#0B0B0C] group-hover:underline group-hover:underline-offset-4">
                    {rel.name}
                  </div>
                  <div className="mt-auto flex items-baseline justify-center gap-2 pt-3">
                    <span className="kv-price text-[20px] text-[#0B0B0C]">{formatNzd(rel.priceNzd)}</span>
                    {rel.compareAtNzd > rel.priceNzd && (
                      <span className="kv-price text-[14px] text-[#999999] line-through">
                        {formatNzd(rel.compareAtNzd)}
                      </span>
                    )}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
