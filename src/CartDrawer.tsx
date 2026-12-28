import React from 'react';
import { ArrowRight, Gift, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { CartItem } from './types';
import { DISCOUNT_PERCENT, PRODUCTS, formatNzd } from './products';
import { STORE_CONFIG } from './storeConfig';
import { CHRISTMAS_OFFER, christmasOfferFor } from './offer';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number, variantId?: string) => void;
  onRemoveItem: (productId: string, variantId?: string) => void;
  onProceedToCheckout: () => void;
}

const FREE_SHIPPING_THRESHOLD = STORE_CONFIG.shipping.freeThresholdNzd;
const FLAT_COURIER_NZD = STORE_CONFIG.shipping.flatRateNzd;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.priceNzd * item.quantity, 0);
  const savings = items.reduce(
    (sum, item) =>
      sum + Math.max(0, (item.product.compareAtNzd ?? item.product.priceNzd) - item.product.priceNzd) * item.quantity,
    0
  );
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_COURIER_NZD;
  const offer = christmasOfferFor(items);
  const total = Math.max(0, subtotal - offer.discountNzd) + shipping;
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex justify-end bg-[#111318]/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Vault Bag"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#E3E3E3] bg-white px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0B0B0C]" strokeWidth={1.5} />
            <h2 className="kv-label text-[14px] text-[#0B0B0C]">
              Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="-mr-2 p-2 text-[#0B0B0C] hover:text-[#9B6D16]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Free Tracked NZ Shipping Progress Bar */}
        <div className="border-b border-[#E3E3E3] bg-[#F7F7F7] px-6 py-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#374151]">
            <Truck className="h-4 w-4 shrink-0 text-[#C9922B]" />
            {subtotal === 0 ? (
              <span>Free tracked NZ shipping on orders NZ${FREE_SHIPPING_THRESHOLD}+</span>
            ) : remainingForFree === 0 ? (
              <span className="font-medium text-[#15803D]">
                Unlocked: Free Tracked NZ Courier
              </span>
            ) : (
              <span>
                Add <strong className="kv-price">{formatNzd(remainingForFree)}</strong> more for
                free tracked NZ shipping
              </span>
            )}
          </div>
          <div className="mt-2.5 h-0.5 w-full overflow-hidden bg-[#E3E3E3]">
            <div
              className="h-full bg-[#C9922B] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-xs">
                <ShoppingBag className="h-6 w-6 text-[#9B6D16]" />
              </div>
              <h3 className="mt-4 uppercase tracking-[0.05em] text-lg font-medium text-[#111318]">
                Your Vault Bag is empty
              </h3>
              <p className="mt-1 max-w-xs text-xs text-[#6B7280]">
                Explore our {PRODUCTS.length} home appliances and smart home products — all{' '}
                {DISCOUNT_PERCENT}% off.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="kv-btn-solid mt-6"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const { product, quantity, variantId, variantName, variantImageUrl } = item;
                const key = `${product.id}:${variantId ?? 'default'}`;
                const thumb = variantImageUrl ?? product.imageUrl;

                return (
                  <li
                    key={key}
                    className="flex gap-4 border-b border-[#E3E3E3] pb-4"
                  >
                    <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden bg-[#F2F2F2] p-1.5">
                      <img
                        src={thumb}
                        alt={variantName ? `${product.name} — ${variantName}` : product.name}
                        className="kv-media h-full w-full object-contain"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="kv-label text-[10px] text-[#6B6B6B]">
                            {product.brand} · {product.specPill}
                          </div>
                          <h4 className="mt-1 line-clamp-2 text-[13px] uppercase leading-snug tracking-[0.04em] text-[#0B0B0C]">
                            {product.name}
                          </h4>
                          {variantName && (
                            <div className="mt-0.5 text-[11px] font-medium text-[#6B7280]">
                              Colour: <span className="text-[#111318]">{variantName}</span>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id, variantId)}
                          aria-label={`Remove ${product.name}`}
                          className="rounded p-1 text-[#9CA3AF] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-2.5">
                        <div className="inline-flex h-8 items-center border border-[#0B0B0C] bg-white px-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1, variantId)}
                            className="rounded-full p-1 text-[#4B5563] hover:text-[#111318]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-medium text-[#111318]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1, variantId)}
                            disabled={quantity >= product.stock}
                            className="rounded-full p-1 text-[#4B5563] hover:text-[#111318] disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="kv-price text-[17px] font-medium text-[#111318]">
                          {formatNzd(product.priceNzd * quantity)}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Totals & Checkout */}
        {items.length > 0 && (
          <div className="border-t border-[#E3E3E3] bg-white p-5">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal (NZD)</span>
                <span className="kv-price font-medium text-[#111318]">
                  {formatNzd(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Tracked NZ Courier</span>
                <span
                  className={`kv-price font-medium ${
                    shipping === 0 ? 'text-[#15803D]' : 'text-[#111318]'
                  }`}
                >
                  {shipping === 0 ? 'FREE' : formatNzd(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Payment</span>
                <span className="text-[#111318]">Secure card payment</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between font-medium text-[#B91C1C]">
                  <span>You save ({DISCOUNT_PERCENT}% off sale)</span>
                  <span className="kv-price">{formatNzd(savings)}</span>
                </div>
              )}
              {offer.discountNzd > 0 && (
                <div className="flex justify-between font-medium text-[#B91C1C]">
                  <span className="inline-flex items-center gap-1.5"><Gift className="h-3.5 w-3.5" /> {CHRISTMAS_OFFER.name} (extra {CHRISTMAS_OFFER.percentOff}%)</span>
                  <span className="kv-price">−{formatNzd(offer.discountNzd)}</span>
                </div>
              )}
              {offer.active && offer.discountNzd === 0 && offer.eligibleUnits > 0 && (
                <div className="flex items-start gap-1.5 bg-[#FBF6EC] px-2.5 py-2 text-[11px] text-[#0B0B0C]">
                  <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                  <span>
                    Add {offer.unitsNeeded} more item{offer.unitsNeeded > 1 ? 's' : ''} to your bag and save an{' '}
                    <strong>extra {CHRISTMAS_OFFER.percentOff}% on your entire order</strong> ({CHRISTMAS_OFFER.name}).
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E3E3E3] pt-2.5 text-sm font-medium text-[#111318]">
                <span>Total (NZD)</span>
                <span className="kv-price text-[20px]">{formatNzd(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="kv-btn-solid mt-5 h-12 w-full"
            >
              <span>Checkout</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#6B7280]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C9922B]" />
              <span>30-Day Returns • Secure card payment</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
