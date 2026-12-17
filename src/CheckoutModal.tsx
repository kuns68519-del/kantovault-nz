import React, { useEffect, useState } from 'react';
import { AlertCircle, BadgeCheck, CreditCard, Loader2, Lock, ShieldCheck, Truck, Wrench, X } from 'lucide-react';
import { CartItem } from './types';
import { DISCOUNT_PERCENT, formatNzd } from './products';
import { STORE_CONFIG } from './storeConfig';
import { sendEvent } from './tracker';
import { isHeatPump } from './productUtils';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, items, onClose, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setIsSubmitting(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    // Re-enable the pay button if the user comes back from Stripe via the browser back button (bfcache).
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setIsSubmitting(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  if (!isOpen) return null;

  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.product.priceNzd * i.quantity, 0);
  const savings = items.reduce(
    (s, i) => s + Math.max(0, (i.product.compareAtNzd ?? i.product.priceNzd) - i.product.priceNzd) * i.quantity,
    0
  );
  const shipping =
    subtotal === 0 || subtotal >= STORE_CONFIG.shipping.freeThresholdNzd
      ? 0
      : STORE_CONFIG.shipping.flatRateNzd;
  const total = subtotal + shipping;
  const hasHeatPump = items.some((i) => isHeatPump(i.product));
  const hasBeauty = items.some((i) => !isHeatPump(i.product));
  const beautyBrands = Array.from(
    new Set(items.filter((i) => !isHeatPump(i.product)).map((i) => i.product.brand))
  );
  const beautyBrandsLabel =
    beautyBrands.length === 1 ? beautyBrands[0] : 'brand-name products';
  const hasAttachment = items.some((i) => i.product.category === 'Device Attachments');

  const openPolicy = (policyPath: string) => {
    onClose();
    onNavigate(policyPath);
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || items.length === 0) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    sendEvent({ e: 'co', p: '/checkout' });

    try {
      const res = await fetch(`${STORE_CONFIG.adminApiUrl}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.product.id, variantId: i.variantId, qty: i.quantity })),
          email: email.trim() || undefined,
        }),
      });

      let data: { url?: string; error?: string } = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      setErrorMessage(
        data.error ||
          `We couldn't start the secure checkout (error ${res.status}). Please try again or email ${STORE_CONFIG.supportEmail}.`
      );
      setIsSubmitting(false);
    } catch {
      setErrorMessage(
        `We couldn't reach our secure checkout. Please check your connection and try again, or email ${STORE_CONFIG.supportEmail}.`
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/70 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Secure Checkout"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#E5E0D5] bg-[#FAFAF8] p-5 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute right-4 top-4 rounded-full border border-[#E5E0D5] bg-white p-2 text-[#4B5563] transition-colors hover:text-[#111318]"
        >
          <X className="h-4 w-4" />
        </button>

        <form onSubmit={handlePay}>
          <div className="flex items-center gap-2 pr-10 text-xs font-bold uppercase tracking-wider text-[#9B6D16]">
            <Lock className="h-3.5 w-3.5" />
            Secure Card Checkout
          </div>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-[#111318]">Review Your Order</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            You&apos;ll enter your delivery address and card details on Stripe&apos;s secure checkout
            page.
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Items */}
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-2xl border border-[#ECEAE4] bg-white p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#111318]">
                  Your Items ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                </h3>
                {items.length === 0 ? (
                  <p className="mt-3 text-xs text-[#6B7280]">Your Vault Bag is empty.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#F3F1EC]">
                    {items.map((item) => (
                      <li
                        key={`${item.product.id}:${item.variantId ?? 'default'}`}
                        className="flex items-center justify-between gap-3 py-3 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={item.variantImageUrl ?? item.product.imageUrl}
                            alt={item.product.name}
                            width={56}
                            height={56}
                            className="h-14 w-14 shrink-0 rounded-lg border border-[#ECEAE4] bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <div className="line-clamp-2 font-semibold text-[#111318]">{item.product.name}</div>
                            <div className="mt-0.5 font-mono text-[10px] text-[#6B7280]">
                              {item.variantName ? `Colour: ${item.variantName} • ` : ''}
                              {item.variantSku ?? (item.product.mpn || item.product.sku)} • Qty {item.quantity} × {formatNzd(item.product.priceNzd)}
                              {item.product.compareAtNzd > item.product.priceNzd && (
                                <span className="ml-1 line-through">{formatNzd(item.product.compareAtNzd)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono font-semibold text-[#111318]">
                          {formatNzd(item.product.priceNzd * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-[#ECEAE4] bg-white p-4">
                <label htmlFor="checkout-email" className="block text-xs font-bold uppercase tracking-wider text-[#111318]">
                  Email for order receipt <span className="font-normal normal-case text-[#6B7280]">(optional)</span>
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aroha@example.co.nz"
                  className="mt-2 w-full rounded-xl border border-[#E2DDD2] bg-white px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-[#6B7280]">
                  You can also enter or change this on the Stripe checkout page.
                </p>
              </div>

              {hasHeatPump && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-xs text-[#78350F]">
                  <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                  <span>
                    <strong>Heat pumps are supply only — installation not included.</strong> Heat pumps
                    must be installed by a licensed refrigeration/air-conditioning technician and
                    electrician.
                  </span>
                </div>
              )}
              {hasBeauty && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#16A34A]/25 bg-[#F0FDF4] px-4 py-3 text-xs text-[#14532D]">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                  <span>
                    <strong>Genuine {beautyBrandsLabel}.</strong> For hygiene reasons, beauty devices, attachments
                    and skincare can only be returned unopened and unused.
                    {hasAttachment ? ' Please check attachment compatibility before ordering.' : ''}
                  </span>
                </div>
              )}
            </div>

            {/* Right: Summary + Pay */}
            <div className="lg:col-span-5">
              <div className="sticky top-4 rounded-2xl border border-[#ECEAE4] bg-white p-5 shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#111318]">Order Summary</h3>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Subtotal</span>
                    <span className="font-mono font-semibold text-[#111318]">{formatNzd(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#4B5563]">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-[#C9922B]" />
                      {STORE_CONFIG.shipping.carrier}
                    </span>
                    <span
                      className={`font-mono font-semibold ${shipping === 0 ? 'text-[#15803D]' : 'text-[#111318]'}`}
                    >
                      {shipping === 0 ? 'FREE' : formatNzd(shipping)}
                    </span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between font-semibold text-[#B91C1C]">
                      <span>You save ({DISCOUNT_PERCENT}% off sale)</span>
                      <span className="font-mono">{formatNzd(savings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#F0EDE6] pt-2.5 text-sm font-bold text-[#111318]">
                    <span>Total (NZD)</span>
                    <span className="font-mono text-base">{formatNzd(total)}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2.5 text-[11px] text-[#991B1B]"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || items.length === 0}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111318] px-5 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#C9922B] hover:text-[#111318] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-[#111318] disabled:hover:text-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Redirecting to secure checkout…</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      <span>Pay securely with card • {formatNzd(total)}</span>
                    </>
                  )}
                </button>

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#6B7280]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C9922B]" />
                  <span>Visa · Mastercard · Amex · Apple Pay / Google Pay</span>
                </div>
                <p className="mt-1 text-center text-[10px] text-[#9CA3AF]">
                  Payments are processed securely by Stripe. We never see or store your card details.
                </p>

                <p className="mt-3 text-center text-[10px] leading-relaxed text-[#6B7280]">
                  By continuing, you agree to our{' '}
                  <button
                    type="button"
                    onClick={() => openPolicy('/shipping-returns')}
                    className="font-semibold text-[#9B6D16] underline hover:text-[#111318]"
                  >
                    Shipping &amp; Returns Policy
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => openPolicy('/terms')}
                    className="font-semibold text-[#9B6D16] underline hover:text-[#111318]"
                  >
                    Terms of Service
                  </button>
                  .
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
