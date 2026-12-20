import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Mail,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wind,
  Sparkles,
  House,
} from 'lucide-react';
import { STORE_CONFIG } from './storeConfig';
import { DISCOUNT_PERCENT } from './products';
import { CHRISTMAS_OFFER } from './offer';

const formatNzdPlain = (n: number) => `NZ$${n.toLocaleString('en-NZ')}`;

export type PolicySlug = '/about' | '/shipping-returns' | '/privacy' | '/terms' | '/contact';

interface PolicyPagesProps {
  path: PolicySlug;
  onNavigate: (path: string) => void;
}

const ABOUT_RANGES = [
  {
    icon: Wind,
    title: 'Heat Pumps & Air Conditioning',
    body: 'Daikin split system heat pumps, multi-split indoor units and VRV outdoor units for New Zealand homes and light commercial spaces.',
    brands: 'Daikin',
    note: 'Heat pumps are sold supply only. Installation must be carried out by a licensed refrigeration/air-conditioning technician and a registered electrician.',
  },
  {
    icon: Sparkles,
    title: 'Beauty Tech & Skincare',
    body: 'LED light therapy, microcurrent and facial devices, body & wellness tech, device attachments and skincare.',
    brands: 'NuFACE, FOREO, LYMA, Therabody, Dr. Dennis Gross Skincare, MZ Skin, HigherDOSE and more',
    note: 'For hygiene reasons, beauty items can only be returned for change of mind if unopened, unused and sealed.',
  },
  {
    icon: House,
    title: 'Home Appliances & Smart Home',
    body: 'Fridges & freezers, kitchen machines, vacuums & robot vacuums, microwaves, air fryers, coffee machines, smart home security and audio.',
    brands: 'Bosch, Siemens, Samsung, LG, Liebherr, Miele, KitchenAid, Dyson, Magimix, Ninja and more',
    note: 'Some appliances are European-specification models — please check the plug type, voltage and specifications on each listing before ordering.',
  },
];

const TABS: { path: PolicySlug; label: string; title: string }[] = [
  { path: '/about', label: 'About Us', title: 'About KantoVault NZ' },
  { path: '/shipping-returns', label: 'Shipping & Returns', title: 'Shipping & Returns Policy' },
  { path: '/privacy', label: 'Privacy Policy', title: 'Privacy Policy (NZ Privacy Act 2020)' },
  { path: '/terms', label: 'Terms of Service', title: 'Terms of Service' },
  { path: '/contact', label: 'Contact Us', title: 'Contact Us & Auckland Studio' },
];

export const PolicyPages: React.FC<PolicyPagesProps> = ({ path, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Product & Stock Inquiry');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const activeTab = TABS.find((t) => t.path === path) ?? TABS[0];

  useEffect(() => {
    document.title = `${activeTab.title} — ${STORE_CONFIG.storeName}`;
    return () => {
      document.title = `${STORE_CONFIG.storeName} — Heat Pumps, Beauty Tech & Home Appliances NZ`;
    };
  }, [activeTab.title]);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmittedRef(`INQ-NZ-${Math.floor(10000 + Math.random() * 89999)}`);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <a
        href="/"
        onClick={(e) => {
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault();
            onNavigate('/');
          }
        }}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9B6D16] hover:text-[#111318]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to the Store
      </a>

      {/* Page Switcher Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = tab.path === path;
          return (
            <a
              key={tab.path}
              href={tab.path}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  onNavigate(tab.path);
                }
              }}
              className={`rounded-none border px-4 py-2 text-xs font-medium transition-all ${
                active
                  ? 'border-[#111318] bg-[#111318] text-white'
                  : 'border-[#E3E3E3] bg-white text-[#4B5563] hover:border-[#C9922B]'
              }`}
            >
              {tab.label}
            </a>
          );
        })}
      </div>

      {/* Main Content Card */}
      <div className="mt-6 rounded-3xl border border-[#E3E3E3] bg-white p-6 shadow-xs sm:p-10">
        {path === '/about' && (
          <article className="space-y-8 text-sm leading-relaxed text-[#4B5563]">
            <header>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[#9B6D16]">
                <Award className="h-4 w-4" />
                Auckland, New Zealand
              </div>
              <h1 className="mt-2 uppercase tracking-[0.05em] text-3xl font-medium text-[#111318]">
                About {STORE_CONFIG.storeName}
              </h1>
              <p className="mt-2 text-xs text-[#6B7280]">
                {STORE_CONFIG.legalName} • {STORE_CONFIG.address.street}, {STORE_CONFIG.address.city}{' '}
                {STORE_CONFIG.address.postcode}, {STORE_CONFIG.address.country}
              </p>
            </header>

            <section className="space-y-4">
              <p className="text-[22px] font-light leading-snug text-[#111318] sm:text-[26px]">
                Considered technology for the New Zealand home — and for you.
              </p>
              <p>
                <strong>{STORE_CONFIG.storeName}</strong> ({STORE_CONFIG.legalName}) is an independent
                online retailer based in Grey Lynn, Auckland. We bring three specialist ranges together
                under one roof — <strong>climate</strong>, <strong>beauty</strong> and{' '}
                <strong>home</strong> — and sell every one of them the same way: genuine, brand-new
                products, clear New Zealand Dollar pricing and tracked delivery to your door, anywhere in
                Aotearoa.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">Our Ranges</h2>
              <div className="grid gap-4 md:grid-cols-3">
                {ABOUT_RANGES.map((r) => (
                  <div key={r.title} className="flex flex-col rounded-2xl border border-[#E3E3E3] bg-white p-5">
                    <r.icon className="h-6 w-6 text-[#C9922B]" strokeWidth={1.5} />
                    <div className="mt-3 text-[15px] font-medium text-[#111318]">{r.title}</div>
                    <p className="mt-2 text-xs leading-relaxed">{r.body}</p>
                    <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-[#9B6D16]">Brands include</p>
                    <p className="mt-1 text-xs text-[#111318]">{r.brands}</p>
                    <div className="mt-auto pt-4">
                      <p className="border-t border-[#E3E3E3] pt-3 text-[11px] leading-relaxed text-[#6B7280]">
                        <strong className="text-[#111318]">Good to know:</strong> {r.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">How We Work</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                  <PackageCheck className="h-5 w-5 text-[#C9922B]" />
                  <div className="mt-2 font-medium text-[#111318]">Genuine, Brand-New Stock</div>
                  <p className="mt-1 text-xs">
                    Every product we sell is genuine and brand new, checked before dispatch and shipped in
                    its original manufacturer packaging.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                  <Award className="h-5 w-5 text-[#C9922B]" />
                  <div className="mt-2 font-medium text-[#111318]">Honest NZD Pricing</div>
                  <p className="mt-1 text-xs">
                    Prices are shown in New Zealand Dollars with our {DISCOUNT_PERCENT}% saving already
                    applied and the regular price shown alongside — no hidden fees added at checkout.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                  <Truck className="h-5 w-5 text-[#C9922B]" />
                  <div className="mt-2 font-medium text-[#111318]">Nationwide NZ Delivery</div>
                  <p className="mt-1 text-xs">
                    Weekday dispatch before {STORE_CONFIG.shipping.cutoffTime} by tracked courier, with
                    freight for large items such as heat pump units and fridges. Free on orders NZ$
                    {STORE_CONFIG.shipping.freeThresholdNzd}+.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                  <CreditCard className="h-5 w-5 text-[#C9922B]" />
                  <div className="mt-2 font-medium text-[#111318]">Secure Card Payments</div>
                  <p className="mt-1 text-xs">
                    Pay by Visa, Mastercard, American Express, Apple Pay or Google Pay through
                    Stripe&apos;s secure checkout — we never see or store your card details.
                  </p>
                </div>
              </div>
              <div>
                <a
                  href="/"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      onNavigate('/');
                    }
                  }}
                  className="kv-btn-solid inline-flex"
                >
                  Browse the Store
                </a>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                Our Standards &amp; Consumer Protection
              </h2>
              <p>
                All products listed on {STORE_CONFIG.domain} are brand new in original
                manufacturer packaging and backed by our{' '}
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
                  30-day return policy
                </a>{' '}
                as well as your full statutory rights under the{' '}
                <strong>New Zealand Consumer Guarantees Act 1993</strong> and{' '}
                <strong>Fair Trading Act 1986</strong>.
              </p>
              <p>
                Have a question about heat pump sizing, delivery of large items, beauty device compatibility
                or appliance specifications? Visit our{' '}
                <a
                  href="/contact"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      onNavigate('/contact');
                    }
                  }}
                  className="font-medium text-[#9B6D16] underline hover:text-[#111318]"
                >
                  Contact page
                </a>{' '}
                or email{' '}
                <a
                  href={`mailto:${STORE_CONFIG.supportEmail}`}
                  className="font-medium text-[#9B6D16] underline hover:text-[#111318]"
                >
                  {STORE_CONFIG.supportEmail}
                </a>
                .
              </p>
            </section>
          </article>
        )}

        {path === '/shipping-returns' && (
          <article className="space-y-8 text-sm leading-relaxed text-[#4B5563]">
            <header>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[#9B6D16]">
                <Truck className="h-4 w-4" />
                New Zealand Delivery &amp; Returns
              </div>
              <h1 className="mt-2 uppercase tracking-[0.05em] text-3xl font-medium text-[#111318]">
                Shipping &amp; Returns Policy
              </h1>
              <p className="mt-2 text-xs text-[#6B7280]">
                Applies to all orders placed with {STORE_CONFIG.legalName} ({STORE_CONFIG.domain})
                for delivery across New Zealand.
              </p>
            </header>

            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                <div className="font-medium text-[#111318]">Free NZ Shipping</div>
                <div className="mt-1 font-mono text-lg font-medium text-[#15803D]">
                  Orders NZ${STORE_CONFIG.shipping.freeThresholdNzd}+
                </div>
                <p className="mt-1 text-xs">
                  Orders under NZ${STORE_CONFIG.shipping.freeThresholdNzd} ship for a flat NZ$
                  {STORE_CONFIG.shipping.flatRateNzd}.00 tracked rate.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                <div className="font-medium text-[#111318]">Dispatch &amp; Transit</div>
                <div className="mt-1 font-mono text-lg font-medium text-[#111318]">1–3 Days</div>
                <p className="mt-1 text-xs">
                  Orders before {STORE_CONFIG.shipping.cutoffTime} dispatch same business day via{' '}
                  {STORE_CONFIG.shipping.carrier}.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4">
                <div className="font-medium text-[#111318]">Return Window</div>
                <div className="mt-1 font-mono text-lg font-medium text-[#9B6D16]">
                  {STORE_CONFIG.returns.windowDays} Days
                </div>
                <p className="mt-1 text-xs">
                  Zero restocking fees. Heat pumps &amp; appliances: unused &amp; uninstalled. Beauty
                  items: unopened &amp; sealed.
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                1. Order Handling &amp; New Zealand Shipping Rates
              </h2>
              <p>
                All stock is held locally in Auckland, New Zealand. Orders confirmed before{' '}
                <strong>{STORE_CONFIG.shipping.cutoffTime}</strong> Monday–Friday are dispatched the
                same business day (0–1 business day handling). Delivery via{' '}
                <strong>{STORE_CONFIG.shipping.carrier}</strong> takes 1–2 business days for North
                Island urban addresses and 2–3 business days for South Island and rural deliveries
                (1–4 business days total including handling). Heat pump indoor and outdoor units
                are large, bulky items and may be delivered by tracked courier or freight; larger
                outdoor and VRV units can take longer to some rural and South Island addresses.
                Large home appliances such as fridges and freezers are also delivered by freight.
                Beauty tech, skincare and smaller appliances are shipped by tracked courier.
              </p>
              <p>
                <strong>Inspect on delivery:</strong> please check the packaging when your order
                arrives and note any visible damage with the driver before signing, then email us
                photos as soon as possible.
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Orders NZ${STORE_CONFIG.shipping.freeThresholdNzd}.00 NZD and over:</strong>{' '}
                  FREE tracked courier shipping anywhere in New Zealand.
                </li>
                <li>
                  <strong>Orders under NZ${STORE_CONFIG.shipping.freeThresholdNzd}.00 NZD:</strong>{' '}
                  Flat NZ${STORE_CONFIG.shipping.flatRateNzd}.00 NZD tracked courier fee.
                </li>
                <li>
                  <strong>Delivery only:</strong> all orders are delivered to your nominated New
                  Zealand address — we do not offer in-person collection.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                2. 30-Day Change-of-Mind Returns — Heat Pumps, Air Conditioning &amp; Home Appliances
              </h2>
              <p>
                You may return any unused heat pump, home appliance or accessory within{' '}
                <strong>{STORE_CONFIG.returns.windowDays} days</strong> of delivery for a full
                refund or exchange, provided the item remains{' '}
                {STORE_CONFIG.returns.condition.toLowerCase()}. Units that have been installed,
                connected to refrigerant piping, plumbed in or powered on cannot be accepted as
                change-of-mind returns. There is <strong>NZ$0</strong>{' '}
                restocking fee. For change-of-mind returns, return courier/freight costs are the
                customer&apos;s responsibility.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                3. 30-Day Change-of-Mind Returns — Beauty Tech &amp; Skincare
              </h2>
              <p>
                For hygiene reasons, beauty devices (including LED masks, microcurrent, facial and
                body devices), device attachments and skincare
                (including serums, gels and activators) can only be returned for change of mind
                within <strong>{STORE_CONFIG.returns.windowDays} days</strong> of delivery if they
                are <strong>unopened, unused and still sealed</strong> in their original packaging.
                Opened, used or unsealed beauty items cannot be accepted as change-of-mind returns.
                There is <strong>NZ$0</strong> restocking fee; change-of-mind return postage is the
                customer&apos;s responsibility.
              </p>
              <p>
                This does not affect your rights for faulty items: a beauty device or product that
                is faulty or not as described is handled under the Consumer Guarantees Act (see
                section 4).
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                How to Return an Item
              </h2>
              <p>
                To initiate a return, email{' '}
                <a
                  href={`mailto:${STORE_CONFIG.supportEmail}`}
                  className="font-medium text-[#9B6D16] underline"
                >
                  {STORE_CONFIG.supportEmail}
                </a>{' '}
                with your order number (shown on your order confirmation and email). Returns
                should be sent via tracked courier or freight to:
              </p>
              <div className="rounded-xl border border-[#E3E3E3] bg-white p-4 font-mono text-xs text-[#111318]">
                {STORE_CONFIG.legalName} — Returns
                <br />
                {STORE_CONFIG.address.street}
                <br />
                {STORE_CONFIG.address.city} {STORE_CONFIG.address.postcode},{' '}
                {STORE_CONFIG.address.country}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                4. Damaged or Faulty Items, Refunds &amp; NZ Consumer Guarantees Act
              </h2>
              <p>
                Every customer is fully protected under the{' '}
                <strong>New Zealand Consumer Guarantees Act 1993</strong>. If an item arrives
                damaged in transit, is faulty, or is missing components, contact us as soon as
                possible with photos and we will arrange the appropriate remedy
                under the Act — a repair, replacement or refund — and cover return freight for
                faulty or damaged items.
              </p>
              <p>
                Once your return is received and inspected, approved refunds are processed within{' '}
                <strong>{STORE_CONFIG.returns.refundDays}</strong> back to the original card used
                for payment.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                5. Payment
              </h2>
              <p>
                We accept <strong>credit and debit cards</strong> (Visa, Mastercard, American
                Express) as well as Apple Pay and Google Pay where available, processed through{' '}
                <strong>Stripe secure checkout</strong>. Your card is charged when you place your
                order, there is no card surcharge, and a detailed NZD order confirmation is emailed
                with every order. We never see or store your full card details.
              </p>
            </section>
          </article>
        )}

        {path === '/privacy' && (
          <article className="space-y-6 text-sm leading-relaxed text-[#4B5563]">
            <header>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[#9B6D16]">
                <ShieldCheck className="h-4 w-4" />
                New Zealand Privacy Act 2020
              </div>
              <h1 className="mt-2 uppercase tracking-[0.05em] text-3xl font-medium text-[#111318]">
                Privacy Policy
              </h1>
              <p className="mt-2 text-xs text-[#6B7280]">
                Last Updated: December 2026 • {STORE_CONFIG.legalName}
              </p>
            </header>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                1. Information We Collect
              </h2>
              <p>
                When you place an order or submit an inquiry on {STORE_CONFIG.domain}, we collect
                only the information required to process and deliver your order: your name, email
                address, New Zealand mobile number, and delivery address.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                2. How We Use &amp; Share Your Data
              </h2>
              <p>
                We use your contact and address details solely to issue order receipts, answer
                support inquiries, and book tracked deliveries with our New Zealand courier
                partners ({STORE_CONFIG.shipping.carrier}). Card payments are processed by{' '}
                <strong>Stripe</strong>, which receives your payment details directly under its own
                privacy policy — we never see or store your full card number. We never sell, rent,
                or trade your personal details to third-party marketers.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                3. Browser Storage, Cookies &amp; Advertising
              </h2>
              <p>
                Our storefront uses browser{' '}
                <code className="rounded bg-[#F4F2EC] px-1.5 py-0.5 font-mono text-xs text-[#111318]">
                  localStorage
                </code>{' '}
                strictly to remember items in your Vault Bag and Watchlist between page views. We
                record basic, cookie-free visit statistics (pages viewed, referring site or
                campaign, and add-to-bag events) to understand how the store is used; these are not
                linked to your name or contact details.
              </p>
              <p>
                <strong>Google Ads:</strong> we use the Google tag (gtag.js) to measure the
                performance of our Google Ads campaigns. Google may set cookies or use similar
                technologies to record ad clicks and completed purchases (order value and order
                reference). When you complete a purchase, your email address may be shared with
                Google in a hashed (scrambled) form for enhanced conversion measurement. Google
                processes this data under its own privacy policy (policies.google.com/privacy). You
                can manage personalised advertising at adssettings.google.com or block cookies in your
                browser settings. For visitors in New Zealand and most other countries, Google
                advertising measurement is on by default; choose &ldquo;Necessary only&rdquo; in our
                cookie bar to opt out. For visitors in the European Economic Area, the United Kingdom
                and Switzerland, Google advertising cookies are only used after you click &ldquo;Accept
                all&rdquo;. You can change your choice at any time via &ldquo;Cookie settings&rdquo; in
                the footer.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                4. Access &amp; Correction Rights
              </h2>
              <p>
                Under the <strong>New Zealand Privacy Act 2020</strong>, you have the right to
                request access to, or correction of, any personal information we hold about you.
                Email{' '}
                <a
                  href={`mailto:${STORE_CONFIG.supportEmail}`}
                  className="font-medium text-[#9B6D16] underline"
                >
                  {STORE_CONFIG.supportEmail}
                </a>{' '}
                or write to {STORE_CONFIG.address.street}, {STORE_CONFIG.address.city}{' '}
                {STORE_CONFIG.address.postcode}, {STORE_CONFIG.address.country}.
              </p>
            </section>
          </article>
        )}

        {path === '/terms' && (
          <article className="space-y-6 text-sm leading-relaxed text-[#4B5563]">
            <header>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[#9B6D16]">
                <FileText className="h-4 w-4" />
                Store Terms &amp; Conditions
              </div>
              <h1 className="mt-2 uppercase tracking-[0.05em] text-3xl font-medium text-[#111318]">
                Terms of Service
              </h1>
              <p className="mt-2 text-xs text-[#6B7280]">
                Last Updated: December 2026 • Governing Law: New Zealand • {STORE_CONFIG.legalName}
              </p>
            </header>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                1. Pricing &amp; Currency
              </h2>
              <p>
                All prices listed on {STORE_CONFIG.domain} are in{' '}
                <strong>New Zealand Dollars (NZD)</strong> with no hidden overseas import duties or
                payment surcharges. Shipping fees (free for orders NZ$
                {STORE_CONFIG.shipping.freeThresholdNzd}+ or flat NZ$
                {STORE_CONFIG.shipping.flatRateNzd}.00 under NZ$
                {STORE_CONFIG.shipping.freeThresholdNzd}) are shown clearly before order
                confirmation.
              </p>
              <p>
                <strong>{DISCOUNT_PERCENT}% off sale:</strong> where a product shows a
                struck-through regular price alongside a sale price, the displayed sale price is
                the price charged for your order. No discount code is required.
              </p>
              <p id="christmas-offer">
                <strong>{CHRISTMAS_OFFER.name} ({formatNzdPlain(CHRISTMAS_OFFER.discountNzd)} off):</strong> from 19 December
                2026 until 11:59 PM NZDT on {CHRISTMAS_OFFER.endLabel}, orders that include at least{' '}
                {CHRISTMAS_OFFER.minItems} items each priced {formatNzdPlain(CHRISTMAS_OFFER.minItemPriceNzd)} or more (sale
                price, per item) receive {formatNzdPlain(CHRISTMAS_OFFER.discountNzd)} off the order total. Two units of the
                same product qualify. The discount is applied automatically at checkout, once per order, and is
                not exchangeable for cash. If an item from a discounted order is returned and the remaining items
                no longer meet the offer conditions, the {formatNzdPlain(CHRISTMAS_OFFER.discountNzd)} discount is deducted from
                the refund. This does not affect your rights under the Consumer Guarantees Act.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                2. Orders &amp; Card Payments
              </h2>
              <p>
                Orders are paid online by <strong>credit or debit card</strong> (Visa, Mastercard,
                American Express, plus Apple Pay / Google Pay where available) through{' '}
                <strong>Stripe secure checkout</strong>. Your card is charged in NZD when you place
                your order, with no card surcharge. Your order is confirmed once payment succeeds,
                and an NZD order confirmation is emailed to you. All orders are delivered to your
                nominated New Zealand address; in-person collection is not available.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                3. Heat Pumps: Supply Only &amp; Licensed Installation
              </h2>
              <p>
                This clause applies to heat pump and air conditioning products only. All heat pumps
                and air conditioning units are sold <strong>supply only</strong>.
                Installation, refrigerant piping, electrical connection, brackets and
                commissioning are not included. Heat pumps must be installed by a licensed
                refrigeration/air-conditioning technician and a registered electrician in
                accordance with New Zealand regulations and the manufacturer&apos;s instructions.
                You are responsible for selecting a unit of suitable capacity for your space; we
                recommend a heat-load assessment by your installer before ordering.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                4. Beauty Tech &amp; Skincare
              </h2>
              <p>
                All beauty devices (including LED light therapy, microcurrent, facial and body
                devices), attachments and skincare sold by {STORE_CONFIG.storeName} — from NuFACE,
                FOREO, LYMA, Therabody, Dr. Dennis Gross Skincare and the other brands in our range
                — are genuine, brand-new products in their original packaging. Please read and
                follow the manufacturer&apos;s instructions, safety information and
                contraindications supplied with each product before use, and consult a medical
                professional if you are unsure whether a product is suitable for you.
              </p>
              <p>
                Device attachments are model-specific — for example, NuFACE Trinity Classic
                attachments fit the original NuFACE Trinity only, and TRINITY+ attachments fit the
                TRINITY+ device only. Where relevant, each listing states compatibility — please
                check it before ordering. For hygiene reasons, beauty items can only be returned
                for change of mind if unopened, unused and sealed (see our Shipping &amp; Returns
                Policy).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                5. Home Appliances &amp; Smart Home
              </h2>
              <p>
                Home appliances and smart home products are genuine and brand new in their original
                packaging. Some models are European-specification products: plug type, voltage,
                energy labelling, app/region settings and included accessories can differ from New
                Zealand-market models. Each listing shows the specifications supplied by the
                manufacturer — please check them (including dimensions for fridges, freezers and
                built-in appliances) before ordering. Built-in, hard-wired or plumbed appliances must
                be installed by a suitably qualified tradesperson where required by New Zealand
                regulations.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                6. Consumer Guarantees &amp; Governing Law
              </h2>
              <p>
                Nothing in these terms limits your rights under the{' '}
                <strong>New Zealand Consumer Guarantees Act 1993</strong> or the{' '}
                <strong>Fair Trading Act 1986</strong>. These terms are governed by the laws of
                New Zealand.
              </p>
            </section>
          </article>
        )}

        {path === '/contact' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[#9B6D16]">
                  <MapPin className="h-4 w-4" />
                  Auckland, New Zealand
                </div>
                <h1 className="mt-2 uppercase tracking-[0.05em] text-3xl font-medium text-[#111318]">
                  Contact Us
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  Questions about a heat pump model or capacity, a beauty device or attachment, an
                  appliance, payment, or delivery scheduling? Reach our local team directly.
                </p>
              </div>

              <div className="space-y-4 rounded-2xl border border-[#E3E3E3] bg-white p-5 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9922B]" />
                  <div>
                    <div className="font-medium text-[#111318]">{STORE_CONFIG.legalName}</div>
                    <div className="text-[#4B5563]">
                      {STORE_CONFIG.address.street}
                      <br />
                      {STORE_CONFIG.address.city} {STORE_CONFIG.address.postcode},{' '}
                      {STORE_CONFIG.address.country}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#C9922B]" />
                  <a
                    href={`mailto:${STORE_CONFIG.supportEmail}`}
                    className="font-medium text-[#111318] hover:text-[#9B6D16]"
                  >
                    {STORE_CONFIG.supportEmail}
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-[#C9922B]" />
                  <span className="text-[#4B5563]">{STORE_CONFIG.hours}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E3E3E3] bg-white p-4 text-xs text-[#4B5563]">
                <div className="flex items-center gap-1.5 font-medium text-[#111318]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C9922B]" />
                  Customer Support
                </div>
                <p className="mt-1 leading-relaxed">
                  We answer all email inquiries within <strong>1 business day</strong>. All orders
                  are delivered nationwide by tracked courier or freight — we do not offer
                  in-person collection.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submittedRef ? (
                <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-[#16A34A]/30 bg-[#16A34A]/8 p-8 text-center">
                  <CheckCircle2 className="h-10 w-10 text-[#16A34A]" />
                  <h2 className="mt-3 uppercase tracking-[0.05em] text-2xl font-medium text-[#111318]">
                    Inquiry Received
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-[#4B5563]">
                    Reference <strong className="font-mono">{submittedRef}</strong> is ready. For
                    immediate email delivery to our Auckland team, click below or email{' '}
                    <a
                      href={`mailto:${STORE_CONFIG.supportEmail}?subject=${encodeURIComponent(`${subject} (${submittedRef})`)}`}
                      className="font-medium text-[#9B6D16] underline"
                    >
                      {STORE_CONFIG.supportEmail}
                    </a>{' '}
                    directly — we reply within 1 business day ({STORE_CONFIG.hours}).
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      href={`mailto:${STORE_CONFIG.supportEmail}?subject=${encodeURIComponent(`${subject} (${submittedRef})`)}`}
                      className="rounded-none bg-[#111318] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#C9922B] hover:text-[#111318]"
                    >
                      Email Support Directly
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="rounded-none border border-[#E3E3E3] bg-white px-5 py-2.5 text-xs font-medium text-[#111318] hover:border-[#C9922B]"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleInquiry}
                  className="space-y-4 rounded-2xl border border-[#E3E3E3] bg-white p-6"
                >
                  <h2 className="uppercase tracking-[0.05em] text-xl font-medium text-[#111318]">
                    Send a Message
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-medium text-[#4B5563]">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aroha Wilson"
                        className="mt-1 w-full rounded-xl border border-[#E3E3E3] bg-white px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4B5563]">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aroha@example.co.nz"
                        className="mt-1 w-full rounded-xl border border-[#E3E3E3] bg-white px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#4B5563]">Topic</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#E3E3E3] bg-white px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                    >
                      <option>Product &amp; Stock Inquiry</option>
                      <option>Order Status / Courier Tracking</option>
                      <option>Payment &amp; Checkout</option>
                      <option>Returns &amp; Faulty Items</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#4B5563]">Message</label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can our Auckland team help?"
                      className="mt-1 w-full rounded-xl border border-[#E3E3E3] bg-white px-3 py-2 text-sm focus:border-[#C9922B] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-none bg-[#111318] px-6 py-3 text-xs font-medium text-white transition-colors hover:bg-[#C9922B] hover:text-[#111318]"
                  >
                    Submit Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
