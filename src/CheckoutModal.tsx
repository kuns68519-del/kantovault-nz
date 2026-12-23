import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, BadgeCheck, CreditCard, Gift, Loader2, Lock, ShieldCheck, Truck, Wrench, X } from 'lucide-react';
import { CartItem } from './types';
import { DISCOUNT_PERCENT, formatNzd } from './products';
import { STORE_CONFIG } from './storeConfig';
import { CHRISTMAS_OFFER, christmasOfferFor } from './offer';
import { sendEvent } from './tracker';
import { isBeauty, isHeatPump } from './productUtils';

// --- Minimal Stripe.js (v3) loader for Embedded Checkout (no npm dependency) ---
interface EmbeddedCheckoutInstance {
  mount: (el: HTMLElement | string) => void;
  destroy: () => void;
}
interface StripeInstance {
  initEmbeddedCheckout: (opts: { fetchClientSecret: () => Promise<string> }) => Promise<EmbeddedCheckoutInstance>;
}
type StripeCtor = (publishableKey: string) => StripeInstance;
declare global {
  interface Window {
    Stripe?: StripeCtor;
  }
}
let stripeJsPromise: Promise<StripeCtor> | null = null;
function loadStripeJs(): Promise<StripeCtor> {
  if (window.Stripe) return Promise.resolve(window.Stripe);
  if (stripeJsPromise) return stripeJsPromise;
  stripeJsPromise = new Promise<StripeCtor>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/';
    script.async = true;
    script.onload = () => (window.Stripe ? resolve(window.Stripe) : reject(new Error('Stripe.js unavailable')));
    script.onerror = () => {
      stripeJsPromise = null;
      reject(new Error('Stripe.js failed to load'));
    };
    document.head.appendChild(script);
  });
  return stripeJsPromise;
}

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
  const [step, setStep] = useState<'review' | 'payment'>('review');
  const [embedded, setEmbedded] = useState<{ clientSecret: string; publishableKey: string } | null>(null);
  const [embedLoading, setEmbedLoading] = useState(false);
  const [embedError, setEmbedError] = useState<string | null>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setIsSubmitting(false);
    setStep('review');
    setEmbedded(null);
  }, [isOpen]);

  // Mount Stripe Embedded Checkout inside the modal
  useEffect(() => {
    if (!isOpen || step !== 'payment' || !embedded || !mountRef.current) return;
    let cancelled = false;
    let instance: EmbeddedCheckoutInstance | null = null;
    setEmbedLoading(true);
    setEmbedError(null);
    loadStripeJs()
      .then(async (StripeCtor) => {
        if (cancelled) return;
        const stripe = StripeCtor(embedded.publishableKey);
        instance = await stripe.initEmbeddedCheckout({ fetchClientSecret: async () => embedded.clientSecret });
        if (cancelled) {
          instance.destroy();
          return;
        }
        if (mountRef.current) instance.mount(mountRef.current);
        setEmbedLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setEmbedLoading(false);
        setEmbedError(
          `The secure payment form couldn't load. Please check your connection and try again, or email ${STORE_CONFIG.supportEmail}.`
        );
      });
    return () => {
      cancelled = true;
      try {
        instance?.destroy();
      } catch {
        // ignore
      }
    };
  }, [isOpen, step, embedded]);

  const backToReview = () => {
    setStep('review');
    setEmbedded(null);
  };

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
  const offer = christmasOfferFor(items);
  const total = Math.max(0, subtotal - offer.discountNzd) + shipping;
  const hasHeatPump = items.some((i) => isHeatPump(i.product));
  const hasBeauty = items.some((i) => isBeauty(i.product));
  const beautyBrands = Array.from(
    new Set(items.filter((i) => isBeauty(i.product)).map((i) => i.product.brand))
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
          mode: 'embedded',
          items: items.map((i) => ({ id: i.product.id, variantId: i.variantId, qty: i.quantity })),
          email: email.trim() || undefined,
        }),
      });

      let data: { url?: string; clientSecret?: string; publishableKey?: string; error?: string } = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (data.clientSecret && data.publishableKey) {
        // Show Stripe's payment form embedded inside this page
        setEmbedded({ clientSecret: data.clientSecret, publishableKey: data.publishableKey });
        setStep('payment');
        setIsSubmitting(false);
        return;
      }

      if (data.url) {
        // Fallback: Stripe-hosted checkout page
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

  if (step === 'payment' && embedded) {
    return (
      <div
        className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/70 p-0 backdrop-blur-xs sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Secure Payment"
      >
        <div className="animate-modal-in relative flex h-full max-h-none w-full max-w-5xl flex-col bg-white shadow-2xl sm:h-auto sm:max-h-[94vh]">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E3E3E3] px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={backToReview}
              className="kv-label inline-flex items-center gap-1.5 text-[12px] text-[#0B0B0C] hover:text-[#9B6D16]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to bag review
            </button>
            <div className="kv-label hidden items-center gap-1.5 text-[11px] text-[#9B6D16] sm:inline-flex">
              <Lock className="h-3.5 w-3.5" />
              Secure payment by Stripe
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close checkout"
              className="p-1.5 text-[#4B5563] transition-colors hover:text-[#111318]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative min-h-[420px] flex-1 overflow-y-auto px-2 py-4 sm:px-6 sm:py-6">
            {embedLoading && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-[#6B7280]">
                <Loader2 className="h-5 w-5 animate-spin text-[#C9922B]" />
                Loading secure payment form…
              </div>
            )}
            {embedError && (
              <div
                role="alert"
                className="mx-auto mt-6 flex max-w-lg items-start gap-2 border border-[#DC2626]/30 bg-[#FEF2F2] px-3 py-2.5 text-[12px] text-[#991B1B]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{embedError}</span>
              </div>
            )}
            <div ref={mountRef} id="stripe-embedded-checkout" />
          </div>
        </div>
      </div>
    );
  }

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
        className="animate-modal-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#E3E3E3] bg-white p-5 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute right-4 top-4 rounded-full border border-[#E3E3E3] bg-white p-2 text-[#4B5563] transition-colors hover:text-[#111318]"
        >
          <X className="h-4 w-4" />
        </button>

        <form onSubmit={handlePay}>
          <div className="flex items-center gap-2 pr-10 text-xs font-medium uppercase tracking-wider text-[#9B6D16]">
            <Lock className="h-3.5 w-3.5" />
            Secure Card Checkout
          </div>
          <h2 className="mt-1 uppercase tracking-[0.05em] text-2xl font-medium text-[#111318]">Review Your Order</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            You&apos;ll enter your delivery address and card details in the secure Stripe payment form
            on the next step — without leaving this site.
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Items */}
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                <h3 className="text-xs font-medium uppercase tracking-wider text-[#111318]">
                  Your Items ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                </h3>
                {items.length === 0 ? (
                  <p className="mt-3 text-xs text-[#6B7280]">Your Vault Bag is empty.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#E3E3E3]">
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
                            className="h-14 w-14 shrink-0 rounded-lg border border-[#E3E3E3] bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <div className="line-clamp-2 font-medium text-[#111318]">{item.product.name}</div>
                            <div className="mt-0.5 font-mono text-[10px] text-[#6B7280]">
                              {item.variantName ? `Colour: ${item.variantName} • ` : ''}
                              {item.variantSku ?? (item.product.mpn || item.product.sku)} • Qty {item.quantity} × {formatNzd(item.product.priceNzd)}
                              {item.product.compareAtNzd > item.product.priceNzd && (
                                <span className="ml-1 line-through">{formatNzd(item.product.compareAtNzd)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 kv-price font-medium text-[#111318]">
                          {formatNzd(item.product.priceNzd * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                <label htmlFor="checkout-email" className="block text-xs font-medium uppercase tracking-wider text-[#111318]">
                  Email for order receipt <span className="font-normal normal-case text-[#6B7280]">(optional)</span>
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aroha@example.co.nz"
                  className="mt-2 w-full border border-[#0B0B0C] bg-white px-3 py-2.5 text-[15px] focus:border-[#C9922B] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-[#6B7280]">
                  You can also enter or change this in the payment form.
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
              <div className="sticky top-4 rounded-2xl border border-[#E3E3E3] bg-white p-5 shadow-2xs">
                <h3 className="text-xs font-medium uppercase tracking-wider text-[#111318]">Order Summary</h3>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Subtotal</span>
                    <span className="kv-price font-medium text-[#111318]">{formatNzd(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#4B5563]">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-[#C9922B]" />
                      {STORE_CONFIG.shipping.carrier}
                    </span>
                    <span
                      className={`kv-price font-medium ${shipping === 0 ? 'text-[#15803D]' : 'text-[#111318]'}`}
                    >
                      {shipping === 0 ? 'FREE' : formatNzd(shipping)}
                    </span>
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
                  <div className="flex justify-between border-t border-[#E3E3E3] pt-2.5 text-sm font-medium text-[#111318]">
                    <span>Total (NZD)</span>
                    <span className="kv-price text-[20px]">{formatNzd(total)}</span>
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
                  className="kv-btn-solid mt-5 h-12 w-full disabled:hover:bg-[#0B0B0C] disabled:hover:text-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Opening secure payment…</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      <span>Continue to secure payment • {formatNzd(total)}</span>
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
                    className="font-medium text-[#9B6D16] underline hover:text-[#111318]"
                  >
                    Shipping &amp; Returns Policy
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => openPolicy('/terms')}
                    className="font-medium text-[#9B6D16] underline hover:text-[#111318]"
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
