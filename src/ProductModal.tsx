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
import { getCompatibilityNote, isHeatPump } from './productUtils';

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
        className="animate-modal-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#E5E0D5] bg-[#FAFAF8] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product modal"
          className="absolute right-4 top-4 z-10 rounded-full border border-[#E5E0D5] bg-white p-2 text-[#4B5563] transition-colors hover:text-[#111318]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:gap-8">
          {/* Left Studio Gallery */}
          <div className="lg:col-span-5">
            <div
              key={`${product.id}-${activeImage}`}
              ref={imgWrapRef}
              className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-[#ECEAE4] bg-white p-4"
            >
              <img
                src={activeImage}
                alt={selectedVariant ? `${product.name} — ${selectedVariant.name}` : product.name}
                width={600}
                height={600}
                className="h-full w-full object-contain"
              />
            </div>

            {/* Thumbnails */}
            {activeGallery.length > 1 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {activeGallery.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`h-14 w-14 overflow-hidden rounded-lg border-2 bg-white p-1 transition-all ${
                      i === activeImgIdx
                        ? 'border-[#111318] ring-1 ring-[#C9922B]'
                        : 'border-[#ECEAE4] hover:border-[#C9922B]'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            {/* Condition Ribbon */}
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#E5DEC9] bg-[#F7F3E7] px-3.5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#7A5410]">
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
                className="font-mono text-[11px] font-semibold text-[#9B6D16] underline hover:text-[#111318]"
              >
                {activeSku} • Full Page
              </a>
            </div>
          </div>

          {/* Right Inspection Details */}
          <div className="flex flex-col lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="rounded-full bg-[#111318] px-3 py-1 text-[11px] font-semibold text-[#E5B85B]">
                {product.era}
              </span>
              <span className="rounded-full bg-[#C9922B]/15 px-3 py-1 text-[11px] font-bold text-[#8F6311]">
                {product.badge}
              </span>
              <span className="rounded-full border border-[#16A34A]/30 bg-[#16A34A]/10 px-3 py-1 text-[11px] font-semibold text-[#15803D]">
                In Stock in Auckland ({product.stock} available)
              </span>
            </div>

            <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug text-[#111318] sm:text-3xl">
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-3xl font-bold text-[#111318]">
                {formatNzd(product.priceNzd)}
              </span>
              {product.compareAtNzd > product.priceNzd && (
                <span className="font-mono text-base text-[#9CA3AF] line-through">
                  {formatNzd(product.compareAtNzd)}
                </span>
              )}
              <span className="rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[11px] font-bold text-white">
                {DISCOUNT_PERCENT}% OFF
              </span>
              <span className="text-xs font-medium text-[#6B7280]">
                NZD • Sale price • No Hidden Fees
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#4B5563]">
              <strong>{product.specPill}</strong> • {product.shortSpec}
            </p>

            {/* Colour Swatches */}
            {product.variants && product.variants.length > 0 && selectedVariant && (
              <div className="mt-4">
                <div className="text-xs font-semibold text-[#4B5563]">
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
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                          isActive
                            ? 'border-[#111318] bg-[#111318] text-white'
                            : 'border-[#E5E0D5] bg-white text-[#374151] hover:border-[#C9922B]'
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
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#111318]">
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
                    <strong>Genuine {product.brand}.</strong> Brand new and sealed. For hygiene reasons,
                    beauty items can only be returned unopened and unused.
                  </span>
                </div>
              </>
            )}

            {/* NZ Dispatch Notice */}
            <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[#E5E0D5] bg-white px-3.5 py-2.5 text-xs text-[#374151]">
              <Truck className="h-4 w-4 shrink-0 text-[#C9922B]" />
              <span>
                Ships from <strong>Auckland</strong> via tracked NZ courier
                {isHeatPump(product) ? '/freight' : ''} (Free on orders NZ$100+, otherwise NZ$10).
              </span>
            </div>

            {/* Quantity + Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#DCD7CB] bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="rounded-full p-1.5 text-[#4B5563] hover:bg-[#F3F1EC] hover:text-[#111318]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-semibold text-[#111318]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="rounded-full p-1.5 text-[#4B5563] hover:bg-[#F3F1EC] hover:text-[#111318]"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, quantity, imgWrapRef.current, selectedVariant);
                  onClose();
                }}
                className="flex-1 rounded-full bg-[#111318] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-[#C9922B] hover:text-[#111318]"
              >
                Add to Vault Bag • {formatNzd(product.priceNzd * quantity)}
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(product.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-xs font-semibold transition-all ${
                  isWatched
                    ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#B91C1C]'
                    : 'border-[#DCD7CB] bg-white text-[#374151] hover:border-[#C9922B]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWatched ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
                <span>{isWatched ? 'Saved' : 'Watchlist'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
