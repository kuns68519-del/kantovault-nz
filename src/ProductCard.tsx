import React, { useRef, useState } from 'react';
import { Check, Eye, Heart, Plus, ShieldCheck } from 'lucide-react';
import { Product, ProductVariant } from './types';
import { DISCOUNT_PERCENT, formatNzd } from './products';
import { getProductTypeLabel } from './productUtils';

interface ProductCardProps {
  product: Product;
  index: number;
  isWatched: boolean;
  onNavigate: (path: string) => void;
  onToggleWatchlist: (id: string) => void;
  onInspect: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl: HTMLElement | null, variant?: ProductVariant) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index,
  isWatched,
  onNavigate,
  onToggleWatchlist,
  onInspect,
  onAddToCart,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    product.variants?.[0]
  );
  const [justAdded, setJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    el.style.setProperty('--ry', `${((px - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${((0.5 - py) * 8).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handleMouseLeave = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const activeImageUrl = selectedVariant ? selectedVariant.imageUrl : product.imageUrl;
  const productHref = selectedVariant
    ? `/product/${product.id}?color=${selectedVariant.id}`
    : `/product/${product.id}`;

  const isFeaturedBadge = product.badge === 'Premium Range' || product.badge === 'Best Value';

  const handleOpenProductPage = (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onNavigate(productHref);
    }
  };

  return (
    <article
      ref={cardRef}
      onClick={() => onNavigate(productHref)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ animationDelay: `${(index % 4) * 60}ms` }}
      className="tilt-card animate-card-in group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#ECEAE4] bg-white hover:-translate-y-0.5 hover:border-[#C9922B]/55 hover:shadow-[0_24px_50px_-20px_rgba(201,146,43,0.45)]"
    >
      {/* Top Badges Row */}
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
            {DISCOUNT_PERCENT}% OFF
          </span>
          <span className="rounded-md bg-[#F4F2EC] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#374151]">
            {product.specPill}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide ${
              isFeaturedBadge
                ? 'bg-[#DC2626]/10 text-[#B91C1C]'
                : 'bg-[#C9922B]/14 text-[#8F6311]'
            }`}
          >
            {product.badge}
          </span>
        </div>

        <button
          type="button"
          aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(product.id);
          }}
          className="rounded-full p-1.5 text-[#9CA3AF] transition-colors hover:bg-[#FAF7F0] hover:text-[#DC2626]"
        >
          <Heart className={`h-4 w-4 ${isWatched ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
        </button>
      </div>

      {/* Product Photography Container */}
      <a
        href={productHref}
        onClick={handleOpenProductPage}
        className="relative mx-4 mt-2 block aspect-square overflow-hidden rounded-xl border border-[#F0EDE6] bg-white p-3"
      >
        <div ref={imgWrapRef} className="flex h-full w-full items-center justify-center">
          {!imgFailed ? (
            <img
              src={activeImageUrl}
              alt={selectedVariant ? `${product.name} — ${selectedVariant.name}` : product.name}
              width={600}
              height={600}
              loading={index < 6 ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-[#9B6D16]">
              <ShieldCheck className="h-10 w-10 opacity-70" />
              <span className="mt-2 font-mono text-xs font-semibold">{product.sku}</span>
            </div>
          )}
        </div>

        {/* Quick Inspect Modal Trigger Pill */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onInspect(product);
          }}
          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#111318]/88 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 transition-opacity duration-200 hover:bg-[#111318] group-hover:opacity-100"
        >
          <Eye className="h-3 w-3 text-[#E5B85B]" />
          Quick View
        </button>
      </a>

      {/* Product Metadata */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5">
        <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#9B6D16]">
          <span className="truncate">{product.setName}</span>
          <span className="shrink-0 text-[#15803D]">In Stock</span>
        </div>

        <h3 className="mt-1 line-clamp-2 min-h-[2.6rem] text-sm font-semibold leading-snug text-[#111318] transition-colors group-hover:text-[#8F6311]">
          <a href={productHref} onClick={handleOpenProductPage} className="hover:underline">
            {product.name}
          </a>
        </h3>

        <p className="mt-1 line-clamp-1 text-xs text-[#6B7280]">
          {product.category} • {getProductTypeLabel(product)}
        </p>
        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#9CA3AF]">{product.shortSpec}</p>

        {/* Interactive Colour Swatches (for multi-colour products) */}
        {product.variants && product.variants.length > 0 && (
          <div
            className="mt-2.5 flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {product.variants.map((variant) => {
              const isSelected = selectedVariant?.id === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  title={variant.name}
                  aria-label={`Select ${variant.name}`}
                  onClick={() => {
                    setSelectedVariant(variant);
                    setImgFailed(false);
                  }}
                  className={`h-5 w-5 rounded-full border transition-all ${
                    isSelected
                      ? 'scale-110 border-[#111318] ring-2 ring-[#C9922B]/60 ring-offset-1'
                      : 'border-[#D1D5DB] hover:scale-105'
                  }`}
                  style={{ backgroundColor: variant.hex }}
                />
              );
            })}
            {selectedVariant && (
              <span className="ml-1 truncate text-[11px] font-medium text-[#4B5563]">
                {selectedVariant.name}
              </span>
            )}
          </div>
        )}

        {/* Bottom Pricing + CTA Row */}
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-[#F3F1EC] pt-3.5">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-lg font-bold tracking-tight text-[#111318]">
                {formatNzd(product.priceNzd)}
              </span>
              {product.compareAtNzd > product.priceNzd && (
                <span className="font-mono text-xs text-[#9CA3AF] line-through">
                  {formatNzd(product.compareAtNzd)}
                </span>
              )}
            </div>
            <div className="text-[10px] font-medium text-[#6B7280]">NZD • Sale price</div>
          </div>

          <button
            key={justAdded ? 'added' : 'add'}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product, imgWrapRef.current, selectedVariant);
              setJustAdded(true);
              window.setTimeout(() => setJustAdded(false), 1400);
            }}
            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
              justAdded
                ? 'animate-added-pop bg-[#C9922B] text-[#111318]'
                : 'bg-[#111318] text-white hover:bg-[#C9922B] hover:text-[#111318]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
