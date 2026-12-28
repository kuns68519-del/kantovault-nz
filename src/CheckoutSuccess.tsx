import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Loader2, Mail, PackageCheck, Truck } from 'lucide-react';
import { formatNzd } from './products';
import { STORE_CONFIG } from './storeConfig';

interface CheckoutSuccessProps {
  onNavigate: (path: string) => void;
  onPaid: () => void;
}

type ConfirmState =
  | { status: 'loading' }
  | { status: 'paid'; orderNumber?: string; email?: string; totalNzd?: number }
  | { status: 'unpaid' }
  | { status: 'error'; message: string };

interface ConfirmResponse {
  paid?: boolean;
  status?: string;
  payment_status?: string;
  orderNumber?: string;
  order_number?: string;
  number?: string | number;
  email?: string;
  customerEmail?: string;
  total?: number;
  totalNzd?: number;
  amount_total?: number;
  error?: string;
}

function parseConfirm(data: ConfirmResponse): ConfirmState {
  const paid =
    data.paid === true ||
    data.status === 'paid' ||
    data.payment_status === 'paid' ||
    data.status === 'complete';
  if (!paid) {
    if (data.error) return { status: 'error', message: data.error };
    return { status: 'unpaid' };
  }
  const orderNumber =
    data.orderNumber ?? data.order_number ?? (data.number !== undefined ? String(data.number) : undefined);
  const totalNzd =
    typeof data.totalNzd === 'number'
      ? data.totalNzd
      : typeof data.total === 'number'
        ? data.total
        : typeof data.amount_total === 'number'
          ? data.amount_total / 100 // Stripe amounts are in cents
          : undefined;
  return { status: 'paid', orderNumber, email: data.email ?? data.customerEmail, totalNzd };
}

type GtagFn = (...args: unknown[]) => void;

// Google Ads "Purchase" conversion. Fires once per Stripe session (deduplicated in localStorage
// and by transaction_id on Google's side), with the real order value in NZD.
function trackPurchaseConversion(
  state: { orderNumber?: string; email?: string; totalNzd?: number },
  sessionId: string,
) {
  try {
    const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
    if (typeof gtag !== 'function') return;
    const transactionId = state.orderNumber || sessionId.slice(-40);
    const key = `kv-conv-${transactionId}`;
    if (transactionId && window.localStorage.getItem(key)) return;
    if (state.email) {
      // Enhanced conversions: gtag normalises and hashes the email before sending.
      gtag('set', 'user_data', { email: state.email.trim().toLowerCase() });
    }
    const value = typeof state.totalNzd === 'number' && state.totalNzd > 0 ? state.totalNzd : 1.0;
    // One conversion event per Google Ads account (each has its own Purchase action).
    for (const sendTo of STORE_CONFIG.googleAds.purchaseSendTo) {
      gtag('event', 'conversion', {
        send_to: sendTo,
        value,
        currency: 'NZD',
        transaction_id: transactionId,
      });
    }
    if (transactionId) window.localStorage.setItem(key, '1');
  } catch {
    /* tracking must never break the confirmation page */
  }
}

export const CheckoutSuccess: React.FC<CheckoutSuccessProps> = ({ onNavigate, onPaid }) => {
  const [state, setState] = useState<ConfirmState>({ status: 'loading' });
  const paidHandled = useRef(false);
  const sessionRef = useRef<string>('');

  useEffect(() => {
    document.title = `Order Confirmation — ${STORE_CONFIG.storeName}`;
    const sessionId = new URLSearchParams(window.location.search).get('session_id');
    sessionRef.current = sessionId || '';
    if (!sessionId) {
      setState({ status: 'error', message: 'No checkout session was found in this link.' });
      return;
    }

    let cancelled = false;
    fetch(`${STORE_CONFIG.adminApiUrl}/api/checkout/confirm?session_id=${encodeURIComponent(sessionId)}`)
      .then(async (res) => {
        let data: ConfirmResponse = {};
        try {
          data = await res.json();
        } catch {
          data = {};
        }
        if (cancelled) return;
        if (!res.ok && !data.paid && data.status !== 'paid') {
          setState({
            status: 'error',
            message: data.error || `We couldn't confirm your payment (error ${res.status}).`,
          });
          return;
        }
        setState(parseConfirm(data));
      })
      .catch(() => {
        if (!cancelled) {
          setState({ status: 'error', message: "We couldn't reach our order system to confirm your payment." });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (state.status === 'paid' && !paidHandled.current) {
      paidHandled.current = true;
      trackPurchaseConversion(state, sessionRef.current);
      onPaid();
    }
  }, [state, onPaid]);

  const goHome = (e?: React.MouseEvent) => {
    if (e && (e.metaKey || e.ctrlKey)) return;
    e?.preventDefault();
    onNavigate('/');
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="rounded-3xl border border-[#E3E3E3] bg-white p-6 text-center shadow-xs sm:p-10">
        {state.status === 'loading' && (
          <div className="flex flex-col items-center py-8">
            <Loader2 className="h-10 w-10 animate-spin text-[#C9922B]" />
            <h1 className="mt-4 uppercase tracking-[0.05em] text-2xl font-medium text-[#111318]">Confirming your payment…</h1>
            <p className="mt-2 text-sm text-[#6B7280]">This only takes a moment. Please don&apos;t close this page.</p>
          </div>
        )}

        {state.status === 'paid' && (
          <div>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A]/12 text-[#16A34A]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="mt-4 font-mono text-xs font-medium uppercase tracking-widest text-[#9B6D16]">
              Payment received
            </p>
            <h1 className="mt-1 uppercase tracking-[0.05em] text-3xl font-medium text-[#111318]">
              Thank you!{state.orderNumber ? ` Order #${state.orderNumber} confirmed` : ' Your order is confirmed'}
            </h1>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#4B5563]">
              {state.email ? (
                <>
                  A confirmation email is on its way to <strong>{state.email}</strong>.
                </>
              ) : (
                <>A confirmation email is on its way to the address you entered at checkout.</>
              )}
            </p>
            {typeof state.totalNzd === 'number' && (
              <p className="mt-3 text-sm text-[#111318]">
                Total paid: <strong className="font-mono">{formatNzd(state.totalNzd)}</strong> NZD
              </p>
            )}

            <div className="mx-auto mt-6 max-w-lg space-y-3 rounded-2xl border border-[#E3E3E3] bg-white p-5 text-left text-xs text-[#374151]">
              <div className="font-medium uppercase tracking-wider text-[#111318]">What happens next</div>
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#C9922B]" />
                <span>
                  We&apos;ll dispatch your order from Auckland via {STORE_CONFIG.shipping.carrier} and email you
                  tracking details as soon as it&apos;s on its way.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C9922B]" />
                <span>
                  Questions about your order? Email{' '}
                  <a href={`mailto:${STORE_CONFIG.supportEmail}`} className="font-medium text-[#9B6D16] underline">
                    {STORE_CONFIG.supportEmail}
                  </a>
                  {state.orderNumber ? ` with order #${state.orderNumber}` : ''}.
                </span>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border border-[#E3E3E3] bg-[#F7F7F7] p-3 text-[#374151]">
                <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C9922B]" />
                <span>
                  <strong>Inspect on delivery.</strong> Please check the packaging when your order
                  arrives, note any visible damage with the driver and keep the packaging until you
                  have checked your items.
                </span>
              </div>
            </div>
          </div>
        )}

        {state.status === 'unpaid' && (
          <div>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F59E0B]/15 text-[#D97706]">
              <Clock className="h-8 w-8" />
            </div>
            <h1 className="mt-4 uppercase tracking-[0.05em] text-2xl font-medium text-[#111318]">Payment not completed</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#4B5563]">
              We haven&apos;t received a completed payment for this checkout. Your bag is still saved — you can
              return to the store and try again. If you believe you were charged, email{' '}
              <a href={`mailto:${STORE_CONFIG.supportEmail}`} className="font-medium text-[#9B6D16] underline">
                {STORE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </div>
        )}

        {state.status === 'error' && (
          <div>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h1 className="mt-4 uppercase tracking-[0.05em] text-2xl font-medium text-[#111318]">
              We couldn&apos;t confirm your order
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#4B5563]">
              {state.message} If your card was charged, your order is safe — please email{' '}
              <a href={`mailto:${STORE_CONFIG.supportEmail}`} className="font-medium text-[#9B6D16] underline">
                {STORE_CONFIG.supportEmail}
              </a>{' '}
              and we&apos;ll confirm it for you.
            </p>
          </div>
        )}

        {state.status !== 'loading' && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/"
              onClick={goHome}
              className="kv-btn-solid"
            >
              {state.status === 'paid' ? 'Continue Browsing' : 'Return to Store'}
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  onNavigate('/contact');
                }
              }}
              className="rounded-none border border-[#E3E3E3] bg-white px-6 py-3 text-xs font-medium text-[#111318] transition-colors hover:border-[#C9922B]"
            >
              Contact Support
            </a>
          </div>
        )}
      </div>
    </section>
  );
};
