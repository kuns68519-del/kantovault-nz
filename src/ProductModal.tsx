import React, { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Heart,
  Info,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { Product, ProductVariant } from './types';
import { DISCOUNT_PERCENT, formatNzd } from './products';
import { getCompatibilityNote, isAppliance, isHeatPump } from './productUtils';

interface ProductModalProps {
  product: Product | null;
  isWatched: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
  onToggleWatchlist: (id: string) => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    sourceEl: HTMLElement | null,
    variant?: ProductVariant
  ) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  isWatched,
  onClose,
  onNavigate,
  onToggleWatchlist,
  onAddToCart,
}) => {
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(undefined);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedVariant(product?.variants?.[0]);
    setActiveImgIdx(0);
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeGallery = selectedVariant ? selectedVariant.gallery : product.gallery;
  const activeImage = activeGallery[activeImgIdx] ?? (selectedVariant ? selectedVariant.imageUrl : product.imageUrl);
  const activeSku = selectedVariant ? selectedVariant.sku : product.sku;
  const productUrl = selectedVariant
    ? `/product/${product.id}?color=${selectedVariant.id}`
    : `/product/${product.id}`;
  const compatibilityNote = getCompatibilityNote(product);

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/65 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#E3E3E3] bg-white shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product modal"
          className="absolute right-3 top-3 z-10 p-2 text-[#0B0B0C] transition-colors hover:text-[#9B6D16]"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>

        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:gap-8">
          {/* Left Studio Gallery */}
          <div className="lg:col-span-5">
            <div
              key={`${product.id}-${activeImage}`}
              ref={imgWrapRef}
              className="flex aspect-square items-center justify-center overflow-hidden bg-[#F2F2F2] p-6"
            >
              <img
                src={activeImage}
                alt={selectedVariant ? `${product.name} — ${selectedVariant.name}` : product.name}
                width={600}
                height={600}
                className="kv-media h-full w-full object-contain"
              />
            </div>

            {/* Thumbnails */}
            {activeGallery.length > 1 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {activeGallery.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    aria-label={`View photo ${i + 1}`}
                    className={`h-14 w-14 overflow-hidden border bg-[#F2F2F2] p-1 transition-colors ${
                      i === activeImgIdx
                        ? 'border-[#0B0B0C]'
                        : 'border-transparent hover:border-[#9A9A9A]'
                    }`}
                  >
                    <img src={img} alt="" className="kv-media h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            {/* Condition Ribbon */}
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#E3E3E3] bg-[#F7F7F7] px-3.5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#7A5410]">
                <ShieldCheck className="h-4 w-4 text-[#C9922B]" />
                {product.condition}
              </span>
              <a
                href={productUrl}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                    onClose();
                    onNavigate(productUrl);
                  }
                }}
                className="font-mono text-[11px] font-medium text-[#9B6D16] underline hover:text-[#111318]"
              >
                {activeSku} • Full Page
              </a>
            </div>
          </div>

          {/* Right Inspection Details */}
          <div className="flex flex-col lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="rounded-none bg-[#111318] px-3 py-1 text-[11px] font-medium text-[#E5B85B]">
                {product.era}
              </span>
              <span className="rounded-none bg-[#C9922B]/15 px-3 py-1 text-[11px] font-medium text-[#8F6311]">
                {product.badge}
              </span>
              <span className="rounded-none border border-[#16A34A]/30 bg-[#16A34A]/10 px-3 py-1 text-[11px] font-medium text-[#15803D]">
                In Stock in Auckland ({product.stock} available)
              </span>
            </div>

            <p className="kv-label mt-4 text-[11px] text-[#6B6B6B]">{product.brand}</p>
            <h2 className="mt-1.5 text-[22px] uppercase leading-snug tracking-[0.05em] text-[#0B0B0C] sm:text-[26px]">
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="kv-price text-[28px] text-[#0B0B0C]">
                {formatNzd(product.priceNzd)}
              </span>
              {product.compareAtNzd > product.priceNzd && (
                <span className="kv-price text-[17px] text-[#999999] line-through">
                  {formatNzd(product.compareAtNzd)}
                </span>
              )}
              <span className="kv-label bg-[#0B0B0C] px-2.5 py-1 text-[11px] text-[#E5B85B]">
                {DISCOUNT_PERCENT}% Off
              </span>
              <span className="text-[12px] text-[#6B6B6B]">
                NZD · Sale price · No Hidden Fees
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#4B5563]">
              <strong>{product.specPill}</strong> • {product.shortSpec}
            </p>

            {/* Colour Swatches */}
            {product.variants && product.variants.length > 0 && selectedVariant && (
              <div className="mt-4">
                <div className="text-xs font-medium text-[#4B5563]">
                  Colour: <strong className="text-[#111318]">{selectedVariant.name}</strong>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const isActive = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariant(variant);
                          setActiveImgIdx(0);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-none border px-3 py-1.5 text-xs font-medium transition-all ${
                          isActive
                            ? 'border-[#111318] bg-[#111318] text-white'
                            : 'border-[#E3E3E3] bg-white text-[#374151] hover:border-[#C9922B]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: variant.hex }}
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-[#4B5563]">{product.description}</p>

            {/* What's Included */}
            <div className="mt-5">
              <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#111318]">
                <PackageCheck className="h-4 w-4 text-[#C9922B]" />
                What&apos;s in the Box
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {product.contents.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-xs text-[#374151]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {isHeatPump(product) ? (
              /* Supply Only Notice (heat pumps only) */
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#78350F]">
                <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                <span>
                  <strong>Supply only — installation not included.</strong> Heat pumps must be installed
                  by a licensed refrigeration/air-conditioning technician and electrician.
                </span>
              </div>
            ) : (
              <>
                {compatibilityNote && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#6366F1]/30 bg-[#EEF2FF] px-3.5 py-2.5 text-xs text-[#3730A3]">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" />
                    <span>
                      <strong>Compatibility:</strong> {compatibilityNote}
                    </span>
                  </div>
                )}
                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4] px-3.5 py-2.5 text-xs text-[#14532D]">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                  <span>
                    <strong>Genuine {product.brand}.</strong>{' '}
                    {isAppliance(product)
                      ? 'Brand new in original packaging. Please inspect your delivery and keep the packaging until you have checked the appliance.'
                      : 'Brand new and sealed. For hygiene reasons, beauty items can only be returned unopened and unused.'}
                  </span>
                </div>
              </>
            )}

            {/* NZ Dispatch Notice */}
            <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[#E3E3E3] bg-white px-3.5 py-2.5 text-xs text-[#374151]">
              <Truck className="h-4 w-4 shrink-0 text-[#C9922B]" />
              <span>
                Ships from <strong>Auckland</strong> via tracked NZ courier
                {isHeatPump(product) ? '/freight' : ''} (Free on orders NZ$100+, otherwise NZ$10).
              </span>
            </div>

            {/* Quantity + Actions */}
            <div className="mt-6 flex flex-wrap items-stretch gap-2">
              <div className="inline-flex h-11 items-center border border-[#0B0B0C] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-full w-10 items-center justify-center text-[#0B0B0C] hover:bg-[#F2F2F2]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
                <span className="w-8 text-center text-[15px] text-[#0B0B0C]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="flex h-full w-10 items-center justify-center text-[#0B0B0C] hover:bg-[#F2F2F2]"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, quantity, imgWrapRef.current, selectedVariant);
                  onClose();
                }}
                className="kv-btn-solid h-11 flex-1"
              >
                Add to Bag · {formatNzd(product.priceNzd * quantity)}
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(product.id)}
                aria-pressed={isWatched}
                className={`kv-label inline-flex h-11 items-center gap-1.5 border px-4 text-[12px] transition-colors ${
                  isWatched
                    ? 'border-[#DC2626] text-[#B91C1C]'
                    : 'border-[#0B0B0C] bg-white text-[#0B0B0C] hover:bg-[#F2F2F2]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWatched ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} strokeWidth={1.5} />
                <span>{isWatched ? 'Saved' : 'Watchlist'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
