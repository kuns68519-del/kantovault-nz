import React, { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  PackageCheck,
  Printer,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { CartItem, OrderSummary } from './types';
import { DISCOUNT_PERCENT, formatNzd } from './products';
import { STORE_CONFIG } from './storeConfig';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onNavigate: (path: string) => void;
  onOrderComplete: (summary: OrderSummary) => void;
}

type FulfillmentMode = 'courier' | 'pickup';

const NZ_REGIONS = [
  'Auckland',
  'Wellington',
  'Christchurch / Canterbury',
  'Waikato',
  'Bay of Plenty',
  'Otago',
  "Hawke's Bay",
  'Manawatū-Whanganui',
  'Northland',
  'Taranaki',
  'Southland',
];

function addBusinessDays(start: Date, businessDays: number): Date {
  const result = new Date(start.getTime());
  let added = 0;
  while (added < businessDays) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return result;
}

function getEstimatedDeliveryRange(isPickup: boolean): string {
  const now = new Date();
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' });
  if (isPickup) {
    return `Ready by ${fmt(addBusinessDays(now, 1))} (by appointment)`;
  }
  const minDate = addBusinessDays(now, 1);
  const maxDate = addBusinessDays(now, 4);
  return `${fmt(minDate)} – ${fmt(maxDate)} (1–4 business days)`;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  onClose,
  onNavigate,
  onOrderComplete,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [suburb, setSuburb] = useState('');
  const [postcode, setPostcode] = useState('');
  const [region, setRegion] = useState('Auckland');
  const [notes, setNotes] = useState('');
  const [fulfillment, setFulfillment] = useState<FulfillmentMode>('courier');
  const [confirmation, setConfirmation] = useState<OrderSummary | null>(null);

  if (!isOpen) return null;

  const isPickup = fulfillment === 'pickup';
  const courierMethod = isPickup
    ? 'Auckland Studio Pickup (Free)'
    : `${STORE_CONFIG.shipping.carrier} (1–3 business days)`;
  const paymentMethod = isPickup
    ? STORE_CONFIG.paymentMethods[1]
    : STORE_CONFIG.paymentMethods[0];

  const subtotal = items.reduce((s, i) => s + i.product.priceNzd * i.quantity, 0);
  const savings = items.reduce(
    (s, i) => s + Math.max(0, (i.product.compareAtNzd ?? i.product.priceNzd) - i.product.priceNzd) * i.quantity,
    0
  );
  const shipping =
    isPickup || subtotal >= STORE_CONFIG.shipping.freeThresholdNzd || subtotal === 0
      ? 0
      : STORE_CONFIG.shipping.flatRateNzd;
  const total = subtotal + shipping;
  const estimatedDelivery = getEstimatedDeliveryRange(isPickup);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const orderNum = `KV-NZ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const deliveryAddress = isPickup
      ? `${STORE_CONFIG.address.street}, ${STORE_CONFIG.address.city} ${STORE_CONFIG.address.postcode}`
      : `${address.trim()}, ${suburb.trim()} ${postcode.trim()}, ${region}`;

    const summary: OrderSummary = {
      orderNumber: orderNum,
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      deliveryAddress,
      deliveryNotes: notes.trim() || undefined,
      region: isPickup ? 'Auckland Studio' : region,
      courierMethod,
      paymentMethod,
      items: [...items],
      subtotalNzd: subtotal,
      shippingNzd: shipping,
      totalNzd: total,
      placedAt: new Date().toLocaleString('en-NZ', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      estimatedDelivery,
    };
    setConfirmation(summary);
    onOrderComplete(summary);
  };

  const handleClose = () => {
    setConfirmation(null);
    onClose();
  };

  const openPolicy = (policyPath: string) => {
    handleClose();
    onNavigate(policyPath);
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/70 p-4 backdrop-blur-xs"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="New Zealand Checkout"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#E5E0D5] bg-[#FAFAF8] p-5 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close checkout"
          className="absolute right-4 top-4 rounded-full border border-[#E5E0D5] bg-white p-2 text-[#4B5563] transition-colors hover:text-[#111318]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Step Progress Bar */}
        <div className="mb-6 flex flex-wrap items-center gap-2 pr-10 text-[11px] font-semibold">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
              confirmation
                ? 'bg-[#16A34A]/12 text-[#15803D]'
                : 'bg-[#111318] text-[#E5B85B]'
            }`}
          >
            <span className="font-mono">1</span>
            <span>Customer &amp; Delivery</span>
          </span>
          <span className="text-[#C7C1B5]">→</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
              confirmation
                ? 'bg-[#16A34A]/12 text-[#15803D]'
                : 'bg-[#EFECE4] text-[#4B5563]'
            }`}
          >
            <span className="font-mono">2</span>
            <span>Pay on Arrival / Pickup</span>
          </span>
          <span className="text-[#C7C1B5]">→</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
              confirmation
                ? 'bg-[#111318] text-[#E5B85B]'
                : 'bg-[#F5F3EE] text-[#9CA3AF]'
            }`}
          >
            <span className="font-mono">3</span>
            <span>Order Receipt</span>
          </span>
        </div>

        {confirmation ? (
          <div className="py-2">
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A]/12 text-[#16A34A]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-[#9B6D16]">
                {confirmation.paymentMethod.includes('Pickup')
                  ? 'Reserved for Auckland Studio Pickup'
                  : 'Cash on Delivery Order Confirmed • Pay on Arrival'}
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#111318]">
                Ngā mihi, {confirmation.customerName}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-[#4B5563]">
                Order <strong className="font-mono text-[#111318]">{confirmation.orderNumber}</strong>{' '}
                is logged with {STORE_CONFIG.storeName} ({confirmation.placedAt}) for{' '}
                <strong>{confirmation.region}</strong>.
              </p>
            </div>

            {/* Order Confirmation & Receipt Card */}
            <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-[#ECEAE4] bg-white p-6 text-xs shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F1EC] pb-4">
                <div>
                  <div className="font-serif text-base font-semibold text-[#111318]">
                    Order Confirmation &amp; Receipt (NZD)
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#6B7280]">
                    {STORE_CONFIG.storeName} • {STORE_CONFIG.address.street},{' '}
                    {STORE_CONFIG.address.city} {STORE_CONFIG.address.postcode}
                  </div>
                </div>
                <span className="rounded-full border border-[#E5DEC9] bg-[#FAF8F3] px-3 py-1 font-mono font-bold text-[#111318]">
                  {confirmation.orderNumber}
                </span>
              </div>

              {/* Customer & Dispatch Details */}
              <div className="mt-4 grid gap-3 border-b border-[#F3F1EC] pb-4 sm:grid-cols-2">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Recipient
                  </div>
                  <div className="mt-1 font-semibold text-[#111318]">{confirmation.customerName}</div>
                  <div className="text-[#4B5563]">{confirmation.email}</div>
                  <div className="font-mono text-[#4B5563]">{confirmation.phone}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    {confirmation.paymentMethod.includes('Pickup')
                      ? 'Collection Location'
                      : 'Delivery Address'}
                  </div>
                  <div className="mt-1 text-[#374151]">{confirmation.deliveryAddress}</div>
                  {confirmation.deliveryNotes && (
                    <div className="mt-1 text-[11px] italic text-[#6B7280]">
                      Note: {confirmation.deliveryNotes}
                    </div>
                  )}
                </div>
              </div>

              {/* Line Items */}
              <ul className="mt-4 space-y-2 border-b border-[#F3F1EC] pb-4">
                {confirmation.items.map((item) => (
                  <li
                    key={`${item.product.id}:${item.variantId ?? 'default'}`}
                    className="flex items-center justify-between gap-3 text-[#374151]"
                  >
                    <span>
                      <strong className="font-mono text-[#111318]">{item.quantity}×</strong>{' '}
                      {item.product.name}
                      {item.variantName ? ` — ${item.variantName}` : ''}{' '}
                      <span className="font-mono text-[11px] text-[#6B7280]">
                        ({item.variantSku ?? item.product.sku})
                      </span>
                    </span>
                    <span className="shrink-0 font-mono font-semibold text-[#111318]">
                      {formatNzd(item.product.priceNzd * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-[#4B5563]">
                  <span>Fulfilment Method</span>
                  <span className="font-semibold text-[#111318]">{confirmation.courierMethod}</span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>Payment Method</span>
                  <span className="font-semibold text-[#111318]">{confirmation.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>Estimated Delivery</span>
                  <span className="font-semibold text-[#111318]">
                    {confirmation.estimatedDelivery ?? estimatedDelivery}
                  </span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>Shipping</span>
                  <span
                    className={`font-mono font-semibold ${
                      confirmation.shippingNzd === 0 ? 'text-[#15803D]' : 'text-[#111318]'
                    }`}
                  >
                    {confirmation.shippingNzd === 0 ? 'FREE' : formatNzd(confirmation.shippingNzd)}
                  </span>
                </div>
                <div className="flex justify-between text-[#6B7280]">
                  <span>COD / Import Surcharge</span>
                  <span className="font-mono text-[#15803D]">NZ$0</span>
                </div>
                <div className="flex justify-between border-t border-[#F3F1EC] pt-3 text-sm font-bold text-[#111318]">
                  <span>
                    {confirmation.paymentMethod.includes('Pickup')
                      ? 'Total Payable on Pickup (NZD)'
                      : 'Total Payable on Delivery (NZD)'}
                  </span>
                  <span className="font-mono">{formatNzd(confirmation.totalNzd)}</span>
                </div>
              </div>

              {confirmation.paymentMethod.includes('Pickup') ? (
                <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAFAF8] p-4 text-[#374151]">
                  <div className="flex items-center gap-1.5 font-semibold text-[#111318]">
                    <PackageCheck className="h-4 w-4 text-[#C9922B]" />
                    Auckland Studio Collection Instructions
                  </div>
                  <p className="mt-1.5 leading-relaxed">
                    Pay <strong>{formatNzd(confirmation.totalNzd)}</strong> (NZD) via Cash or
                    EFTPOS upon collection at{' '}
                    <strong>
                      {STORE_CONFIG.address.street}, {STORE_CONFIG.address.city}{' '}
                      {STORE_CONFIG.address.postcode}
                    </strong>{' '}
                    ({STORE_CONFIG.hours}). Email{' '}
                    <a
                      href={`mailto:${STORE_CONFIG.supportEmail}`}
                      className="font-semibold text-[#9B6D16] underline"
                    >
                      {STORE_CONFIG.supportEmail}
                    </a>{' '}
                    with your reference to schedule your pickup window.
                  </p>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-[#E5DEC9] bg-[#FAF7EE] p-4 text-[#374151]">
                  <div className="flex items-center gap-1.5 font-semibold text-[#7A5410]">
                    <Banknote className="h-4 w-4 text-[#C9922B]" />
                    What Happens Next — Cash on Delivery
                  </div>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-4 leading-relaxed">
                    <li>
                      Orders placed before <strong>{STORE_CONFIG.shipping.cutoffTime}</strong>{' '}
                      Monday–Friday are dispatched same day in the original manufacturer packaging.
                    </li>
                    <li>
                      Your order travels via <strong>{STORE_CONFIG.shipping.carrier}</strong>{' '}
                      (estimated arrival:{' '}
                      <strong>{confirmation.estimatedDelivery ?? estimatedDelivery}</strong>).
                    </li>
                    <li>
                      Pay <strong>{formatNzd(confirmation.totalNzd)}</strong> (NZD, zero COD
                      surcharge) in cash on arrival. Keep order reference{' '}
                      <strong className="font-mono">{confirmation.orderNumber}</strong> handy.
                    </li>
                  </ol>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full border border-[#D8D3C8] bg-white px-5 py-3 text-xs font-semibold text-[#111318] transition-colors hover:border-[#C9922B]"
              >
                <Printer className="h-4 w-4 text-[#C9922B]" />
                Print / Save Order Receipt
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full bg-[#111318] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1F242D]"
              >
                Return to {STORE_CONFIG.storeName}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9B6D16]">
              <Lock className="h-3.5 w-3.5" />
              New Zealand Express Checkout
            </div>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#111318]">
              Complete Your Order
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              No online prepayment required today — pay upon tracked delivery across New Zealand or
              on collection at our Auckland studio.
            </p>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                {/* 1. Fulfillment & Payment Choice */}
                <div className="rounded-2xl border border-[#ECEAE4] bg-white p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#111318]">
                    <Truck className="h-3.5 w-3.5 text-[#C9922B]" />
                    1. Delivery &amp; Payment Method
                  </h3>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 transition-all ${
                        !isPickup
                          ? 'border-[#111318] bg-[#FAF8F3] ring-1 ring-[#111318]/10'
                          : 'border-[#ECEAE4] bg-white hover:border-[#C9922B]/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <input
                            type="radio"
                            name="fulfillment"
                            checked={!isPickup}
                            onChange={() => setFulfillment('courier')}
                            className="mt-0.5 accent-[#111318]"
                          />
                          <div>
                            <div className="text-xs font-bold text-[#111318]">
                              Cash on Delivery (NZ Courier)
                            </div>
                            <div className="mt-0.5 text-[11px] leading-snug text-[#4B5563]">
                              Pay in NZD cash when your {STORE_CONFIG.shipping.carrier} parcel
                              arrives (1–3 business days).
                            </div>
                          </div>
                        </div>
                        <Banknote className="h-4 w-4 shrink-0 text-[#C9922B]" />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-[#ECEAE4] pt-2 text-[11px]">
                        <span className="text-[#6B7280]">0% COD surcharge</span>
                        <span
                          className={`font-mono font-bold ${
                            subtotal >= STORE_CONFIG.shipping.freeThresholdNzd
                              ? 'text-[#15803D]'
                              : 'text-[#111318]'
                          }`}
                        >
                          {subtotal >= STORE_CONFIG.shipping.freeThresholdNzd
                            ? 'FREE'
                            : formatNzd(STORE_CONFIG.shipping.flatRateNzd)}
                        </span>
                      </div>
                    </label>

                    <label
                      className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 transition-all ${
                        isPickup
                          ? 'border-[#111318] bg-[#FAF8F3] ring-1 ring-[#111318]/10'
                          : 'border-[#ECEAE4] bg-white hover:border-[#C9922B]/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <input
                            type="radio"
                            name="fulfillment"
                            checked={isPickup}
                            onChange={() => setFulfillment('pickup')}
                            className="mt-0.5 accent-[#111318]"
                          />
                          <div>
                            <div className="text-xs font-bold text-[#111318]">
                              Auckland Studio Pickup
                            </div>
                            <div className="mt-0.5 text-[11px] leading-snug text-[#4B5563]">
                              Collect by appointment in Grey Lynn &amp; pay via Cash or EFTPOS.
                            </div>
                          </div>
                        </div>
                        <PackageCheck className="h-4 w-4 shrink-0 text-[#C9922B]" />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-[#ECEAE4] pt-2 text-[11px]">
                        <span className="text-[#6B7280]">Cash / EFTPOS</span>
                        <span className="font-mono font-bold text-[#15803D]">FREE</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* 2. Buyer Details */}
                <div className="rounded-2xl border border-[#ECEAE4] bg-white p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#111318]">
                    2. Customer Contact Details
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-[#4B5563]">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Aroha Wilson"
                        className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-[#FAFAF8] px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4B5563]">
                        Email Address (for Order Receipt)
                      </label>
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aroha@example.co.nz"
                        className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-[#FAFAF8] px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4B5563]">
                        NZ Mobile (for Courier Updates)
                      </label>
                      <input
                        type="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="021 123 4567"
                        className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-[#FAFAF8] px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. NZ Delivery Address OR Pickup Info */}
                {isPickup ? (
                  <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF7EE] p-4 text-xs text-[#374151]">
                    <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#7A5410]">
                      <MapPin className="h-3.5 w-3.5 text-[#C9922B]" />
                      3. Studio Collection Address
                    </div>
                    <p className="mt-2 font-semibold text-[#111318]">
                      {STORE_CONFIG.legalName} — {STORE_CONFIG.address.street},{' '}
                      {STORE_CONFIG.address.city} {STORE_CONFIG.address.postcode}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[#4B5563]">
                      <Clock className="h-3.5 w-3.5 text-[#C9922B]" />
                      <span>Collection hours: {STORE_CONFIG.hours} (by appointment)</span>
                    </p>
                    <div className="mt-3">
                      <label className="block text-[11px] font-medium text-[#4B5563]">
                        Preferred Pickup Day / Notes (Optional)
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Thursday afternoon around 2 PM"
                        className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-white px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#ECEAE4] bg-white p-4">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#111318]">
                      <MapPin className="h-3.5 w-3.5 text-[#C9922B]" />
                      3. New Zealand Delivery Address
                    </h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-[#4B5563]">
                          Street Address
                        </label>
                        <input
                          type="text"
                          required
                          autoComplete="street-address"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="18 Queen Street"
                          className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-[#FAFAF8] px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#4B5563]">
                          Suburb / Town
                        </label>
                        <input
                          type="text"
                          required
                          autoComplete="address-level2"
                          value={suburb}
                          onChange={(e) => setSuburb(e.target.value)}
                          placeholder="Auckland Central"
                          className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-[#FAFAF8] px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#4B5563]">
                          NZ Postcode
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={4}
                          pattern="[0-9]{4}"
                          title="Enter a 4-digit New Zealand postcode"
                          autoComplete="postal-code"
                          value={postcode}
                          onChange={(e) => setPostcode(e.target.value)}
                          placeholder="1010"
                          className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-[#FAFAF8] px-3 py-2 font-mono text-sm focus:border-[#C9922B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#4B5563]">
                          NZ Region
                        </label>
                        <select
                          value={region}
                          onChange={(e) => setRegion(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-[#FAFAF8] px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                        >
                          {NZ_REGIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#4B5563]">
                          Delivery Instructions (Optional)
                        </label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="e.g. Ring bell on arrival"
                          className="mt-1 w-full rounded-xl border border-[#E2DDD2] bg-[#FAFAF8] px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Summary Sidebar */}
              <div className="lg:col-span-5">
                <div className="sticky top-4 rounded-2xl border border-[#ECEAE4] bg-white p-5 shadow-2xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#111318]">
                    Order Summary ({items.reduce((s, i) => s + i.quantity, 0)}{' '}
                    {items.reduce((s, i) => s + i.quantity, 0) === 1 ? 'item' : 'items'})
                  </h3>
                  <ul className="mt-3 max-h-56 space-y-2.5 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <li
                        key={`${item.product.id}:${item.variantId ?? 'default'}`}
                        className="flex items-center justify-between gap-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={item.variantImageUrl ?? item.product.imageUrl}
                            alt={item.product.name}
                            width={40}
                            height={40}
                            className="h-10 w-10 shrink-0 rounded-lg border border-[#ECEAE4] bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-[#111318]">
                              {item.product.name}
                            </div>
                            <div className="font-mono text-[10px] text-[#6B7280]">
                              {item.variantName ? `${item.variantName} • ` : ''}Qty {item.quantity} ×{' '}
                              {formatNzd(item.product.priceNzd)}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono font-semibold text-[#111318]">
                          {formatNzd(item.product.priceNzd * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 space-y-2 border-t border-[#F0EDE6] pt-3 text-xs">
                    <div className="flex justify-between text-[#4B5563]">
                      <span>Subtotal</span>
                      <span className="font-mono font-semibold text-[#111318]">
                        {formatNzd(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#4B5563]">
                      <span>{isPickup ? 'Auckland Studio Pickup' : 'Tracked NZ Courier'}</span>
                      <span
                        className={`font-mono font-semibold ${
                          shipping === 0 ? 'text-[#15803D]' : 'text-[#111318]'
                        }`}
                      >
                        {shipping === 0 ? 'FREE' : formatNzd(shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#4B5563]">
                      <span>COD / Handling Fee</span>
                      <span className="font-mono font-semibold text-[#15803D]">NZ$0</span>
                    </div>
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Estimated Arrival</span>
                      <span className="text-right font-medium text-[#111318]">
                        {estimatedDelivery}
                      </span>
                    </div>
                    {savings > 0 && (
                      <div className="flex justify-between font-semibold text-[#B91C1C]">
                        <span>You save ({DISCOUNT_PERCENT}% off sale)</span>
                        <span className="font-mono">{formatNzd(savings)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-[#F0EDE6] pt-2.5 text-sm font-bold text-[#111318]">
                      <span>{isPickup ? 'Due at Pickup (NZD)' : 'Due on Delivery (NZD)'}</span>
                      <span className="font-mono text-base">{formatNzd(total)}</span>
                    </div>
                  </div>

                  {/* Clear COD Assurance Box */}
                  <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAFAF8] p-3 text-[11px] leading-relaxed text-[#4B5563]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#111318]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#C9922B]" />
                      {isPickup
                        ? 'Pay Cash or EFTPOS on Collection'
                        : 'Pay Cash on Delivery — NZ$0 Charged Online'}
                    </div>
                    <p className="mt-1">
                      Includes NZD Order Receipt, tracked delivery from Auckland, and 30-day
                      returns on unused, uninstalled items in original manufacturer packaging.
                      Supply only — installation by a licensed refrigeration/air-conditioning
                      technician and electrician is not included.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="mt-4 w-full rounded-full bg-[#111318] px-5 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#C9922B] hover:text-[#111318]"
                  >
                    {isPickup
                      ? `Confirm Studio Pickup Order • ${formatNzd(total)}`
                      : `Confirm Cash on Delivery Order • ${formatNzd(total)}`}
                  </button>

                  <p className="mt-3 text-center text-[10px] leading-relaxed text-[#6B7280]">
                    By confirming, you agree to our{' '}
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
        )}
      </div>
    </div>
  );
};
