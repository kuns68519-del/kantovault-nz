import React, { useRef, useState } from 'react';
import { Check, Eye, Heart, ShieldCheck } from 'lucide-react';
import { Product, ProductVariant } from './types';
import { DISCOUNT_PERCENT, formatNzd } from './products';

interface ProductCardProps {
  product: Product;
  index: number;
  isWatched: boolean;
  onNavigate: (path: string) => void;
  onToggleWatchlist: (id: string) => void;
  onInspect: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl: HTMLElement | null, variant?: ProductVariant) => void;
}

const BEST_SELLER_SCORE = 90;

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index,
  isWatched,
  onNavigate,
  onToggleWatchlist,
  onInspect,
  onAddToCart,
}) => {
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(product.variants?.[0]);
  const [justAdded, setJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const gallery = selectedVariant ? selectedVariant.gallery : product.gallery;
  const activeImageUrl = selectedVariant ? selectedVariant.imageUrl : product.imageUrl;
  const hoverImageUrl = gallery.find((img) => img !== activeImageUrl);
  const productHref = selectedVariant
    ? `/product/${product.id}?color=${selectedVariant.id}`
    : `/product/${product.id}`;

  const outOfStock = product.stock <= 0;
  const isBestSeller = product.badge === 'Best Seller' || product.demandScore >= BEST_SELLER_SCORE;
  const hasDiscount = product.compareAtNzd > product.priceNzd;

  const handleOpenProductPage = (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onNavigate(productHref);
    }
  };

  return (
    <article
      style={{ animationDelay: `${(index % 4) * 50}ms` }}
      className="animate-fade-up group relative flex h-full flex-col bg-[#F2F2F2]"
    >
      {/* Top-centre flat badges */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center gap-px">
        {outOfStock ? (
          <span className="kv-label bg-[#5B6472] px-3 py-1.5 text-[11px] text-white">Out of Stock</span>
        ) : (
          <>
            {hasDiscount && (
              <span className="kv-label bg-[#0B0B0C] px-3 py-1.5 text-[11px] text-[#E5B85B]">
                {DISCOUNT_PERCENT}% Off
              </span>
            )}
            {isBestSeller && (
              <span className="kv-label bg-[#EFE3C8] px-3 py-1.5 text-[11px] text-[#0B0B0C]">Best Seller</span>
            )}
          </>
        )}
      </div>

      {/* Watchlist heart */}
      <button
        type="button"
        aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
        aria-pressed={isWatched}
        onClick={(e) => {
          e.stopPropagation();
          onToggleWatchlist(product.id);
        }}
        className="absolute right-2 top-9 z-10 p-2 text-[#6B6B6B] transition-colors hover:text-[#DC2626] sm:top-2"
      >
        <Heart className={`h-4 w-4 ${isWatched ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} strokeWidth={1.5} />
      </button>

      {/* Media */}
      <a href={productHref} onClick={handleOpenProductPage} className="relative block aspect-[4/5] overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div ref={imgWrapRef} className="flex h-full w-full items-center justify-center px-6 pb-4 pt-10">
          {!imgFailed ? (
            <>
              <img
                src={activeImageUrl}
                alt=""
                width={600}
                height={750}
                loading={index < 8 ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setImgFailed(true)}
                className={`kv-media h-full w-full object-contain transition-[opacity,transform] duration-500 ${
                  hoverImageUrl ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]'
                }`}
              />
              {hoverImageUrl && (
                <img
                  src={hoverImageUrl}
                  alt=""
                  width={600}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="kv-media absolute inset-0 m-auto h-full w-full object-contain px-6 pb-4 pt-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-[#9B6D16]">
              <ShieldCheck className="h-10 w-10 opacity-70" strokeWidth={1.25} />
              <span className="mt-2 font-mono text-xs">{product.sku}</span>
            </div>
          )}
        </div>
      </a>

      {/* Details */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-1 text-center sm:px-5 sm:pb-5">
        <p className="kv-label truncate text-[11px] text-[#6B6B6B]">
          {product.brand} · {product.category}
        </p>

        <h3 className="mt-2 line-clamp-3 min-h-[3.75rem] text-[14px] uppercase leading-5 tracking-[0.04em] text-[#0B0B0C] sm:text-[15px]">
          <a href={productHref} onClick={handleOpenProductPage} className="hover:underline hover:underline-offset-4">
            {product.name}
          </a>
        </h3>

        <div className="mt-3 flex items-baseline justify-center gap-2">
          <span className="kv-price text-[20px] text-[#0B0B0C] sm:text-[22px]">{formatNzd(product.priceNzd)}</span>
          {hasDiscount && (
            <span className="kv-price text-[14px] text-[#999999] line-through sm:text-[15px]">
              {formatNzd(product.compareAtNzd)}
            </span>
          )}
        </div>

        {product.variants && product.variants.length > 0 && (
          <div className="mt-3 flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
            {product.variants.map((variant) => {
              const isSelected = selectedVariant?.id === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  title={variant.name}
                  aria-label={`Colour: ${variant.name}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedVariant(variant);
                    setImgFailed(false);
                  }}
                  className={`h-3.5 w-3.5 rounded-full border transition-shadow ${
                    isSelected ? 'border-[#0B0B0C] ring-1 ring-[#0B0B0C] ring-offset-2 ring-offset-[#F2F2F2]' : 'border-black/20'
                  }`}
                  style={{ backgroundColor: variant.hex }}
                />
              );
            })}
          </div>
        )}

        <div className="mt-auto flex flex-col gap-2 pt-4">
          <button
            type="button"
            disabled={outOfStock}
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product, imgWrapRef.current, selectedVariant);
              setJustAdded(true);
              window.setTimeout(() => setJustAdded(false), 1400);
            }}
            className={`kv-label flex h-10 w-full items-center justify-center gap-1.5 border text-[12px] transition-colors duration-200 disabled:cursor-not-allowed disabled:border-[#BDBDBD] disabled:text-[#9A9A9A] disabled:hover:bg-transparent ${
              justAdded
                ? 'border-[#0B0B0C] bg-[#0B0B0C] text-white'
                : 'border-[#0B0B0C] bg-transparent text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : outOfStock ? (
              'Sold Out'
            ) : (
              'Add to Bag'
            )}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(product);
            }}
            className="kv-label hidden items-center justify-center gap-1.5 text-[11px] text-[#6B6B6B] underline-offset-4 hover:text-[#0B0B0C] hover:underline md:inline-flex"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
            Quick View
          </button>
        </div>
      </div>
    </article>
  );
};
