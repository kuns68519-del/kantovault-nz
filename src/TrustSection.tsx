import React, { useState } from 'react';
import { Award, ChevronDown, Lock, Mail, PackageCheck, RefreshCw, Truck } from 'lucide-react';
import { DISCOUNT_PERCENT } from './products';

const PILLARS = [
  {
    icon: Truck,
    title: 'Nationwide NZ Delivery',
    body: 'Orders placed before 2:00 PM NZT are dispatched from Auckland by tracked courier (large heat pump units may travel by freight) — free on orders NZ$100+, which covers every product in our range.',
  },
  {
    icon: RefreshCw,
    title: '30-Day Returns',
    body: 'Heat pumps: unused, uninstalled and in original packaging. Beauty tech & skincare: unopened, unused and sealed (hygiene). NZ$0 restocking fee; faulty items handled under the Consumer Guarantees Act.',
  },
  {
    icon: Lock,
    title: 'Secure Card Payments',
    body: 'Pay in NZD by Visa, Mastercard, American Express, Apple Pay or Google Pay through Stripe secure checkout — we never see or store your card details.',
  },
  {
    icon: PackageCheck,
    title: 'Genuine, Brand-New Stock',
    body: 'Brand-new Daikin heat pumps (supply only — installed separately by a licensed installer) and genuine beauty tech from brands like NuFACE, FOREO, LYMA and Therabody, in original packaging.',
  },
];

const FAQS = [
  {
    q: 'What size heat pump do I need?',
    a: 'As a rough starting guide only: around 2.0–2.5 kW suits a small bedroom or study, 3.5 kW a larger bedroom or small living area, 5.0–6.0 kW a medium living room, and 7.0 kW+ a large open-plan space. The right size depends on room volume, insulation, glazing, ceiling height, sun exposure and your local climate, so we strongly recommend a heat-load assessment by your installer before purchasing.',
  },
  {
    q: 'Is heat pump installation included?',
    a: 'No. Heat pumps are sold supply only — installation is not included. They must be installed by a licensed refrigeration/air-conditioning technician and a registered electrician. Please arrange your installer before or at the time of ordering.',
  },
  {
    q: 'How are large heat pump units delivered?',
    a: 'Indoor and outdoor units are dispatched from Auckland by tracked courier or freight, nationwide across the North and South Islands. Larger outdoor and VRV units may travel by freight and can take a little longer. Please inspect the packaging on delivery and note any visible damage with the driver.',
  },
  {
    q: 'Which NuFACE attachments fit my device?',
    a: 'Attachments are device-specific. Trinity Classic attachments (e.g. the Trinity Classic LED Wrinkle Reducer and Lip & Eye attachment) fit the original NuFACE Trinity only. TRINITY+ attachments fit the TRINITY+ device only. Neither fits the MINI+. Each attachment listing shows a compatibility notice — please check it before ordering.',
  },
  {
    q: 'Are your beauty tech products genuine?',
    a: 'Yes. All beauty devices, attachments and skincare we sell — from NuFACE, FOREO, LYMA, Therabody, Dr. Dennis Gross Skincare and the other brands in our range — are genuine, brand-new products in their original sealed packaging. Please follow the manufacturer’s instructions supplied with each product.',
  },
  {
    q: 'How should I use an LED light therapy mask or device?',
    a: 'Always read and follow the manufacturer’s instructions, including recommended session length, frequency and eye-safety guidance. LED devices are not suitable for everyone — do not use them if you are photosensitive or taking photosensitising medication, and check with your doctor first if you are pregnant, have a medical condition or are unsure whether a device is right for you.',
  },
  {
    q: 'Can I return a product?',
    a: 'Change-of-mind returns are accepted within 30 days. Heat pumps must be unused, uninstalled and in their original manufacturer packaging. For hygiene reasons, beauty devices, attachments and skincare can only be returned unopened, unused and sealed. Faulty or damaged items are handled under the Consumer Guarantees Act; contact us and we will make it right.',
  },
  {
    q: `How does the ${DISCOUNT_PERCENT}% off sale work?`,
    a: `Every product currently shows the ${DISCOUNT_PERCENT}% off sale — the struck-through figure is the regular price and the bold figure is the sale price charged at checkout. No codes needed.`,
  },
  {
    q: 'Are there any hidden fees?',
    a: 'No. All prices are listed in New Zealand Dollars (NZD), there are no card surcharges, and delivery is free on orders NZ$100+ (NZ$10 flat rate below that). Shipping is shown before you pay.',
  },
];

export const TrustSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <section id="authentication" className="border-t border-[#ECEAE4] bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#9B6D16]">
            <Award className="h-4 w-4" />
            The KantoVault Promise
          </div>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#111318] sm:text-4xl">
            Comfort at home, confidence in your skin.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4B5563] sm:text-base">
            Whether you&apos;re heating a bedroom with a compact Daikin split system or adding an LED
            mask or microcurrent device to your routine, every product is brand new with transparent
            NZD pricing — now {DISCOUNT_PERCENT}% off across both ranges.
          </p>
        </div>

        {/* 4 Pillars */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#ECEAE4] bg-[#FAFAF8] p-6 transition-colors hover:border-[#C9922B]/50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111318] text-[#E5B85B]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-[#111318]">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">{body}</p>
            </div>
          ))}
        </div>

        {/* FAQ + New Set Drops Alert */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          {/* FAQ Accordion */}
          <div className="lg:col-span-7">
            <h3 className="font-serif text-2xl font-semibold text-[#111318]">
              Frequently Asked Questions
            </h3>
            <div className="mt-4 divide-y divide-[#ECEAE4] rounded-2xl border border-[#ECEAE4] bg-[#FAFAF8]">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#111318]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                          isOpen ? 'rotate-180 text-[#9B6D16]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563]">{item.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Drop Alert Card */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-3xl bg-[#111318] p-7 text-white shadow-lg">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9922B]/20 px-3 py-1 font-mono text-[11px] font-semibold text-[#E5B85B]">
                  <Mail className="h-3.5 w-3.5" />
                  NEW ARRIVALS
                </span>
                <h3 className="mt-4 font-serif text-2xl font-semibold">
                  Be first to hear about new models and restocks.
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#B9BEC9]">
                  Get updates when popular Daikin heat pumps and beauty tech from NuFACE, FOREO,
                  LYMA and more are back in stock.
                </p>
              </div>

              <form onSubmit={handleSubscribe} className="mt-6">
                {subscribed ? (
                  <div className="rounded-2xl border border-[#16A34A]/40 bg-[#16A34A]/15 px-4 py-3 text-xs font-medium text-[#86EFAC]">
                    You&apos;re on the KantoVault NZ update list. We&apos;ll email you when new
                    models and restocks arrive.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.co.nz"
                      className="flex-1 rounded-full border border-[#2D323E] bg-[#1A1E27] px-4 py-3 text-xs text-white placeholder-[#7C8290] focus:border-[#C9922B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-[#C9922B] px-5 py-3 text-xs font-bold text-[#111318] transition-colors hover:bg-[#DDA53B]"
                    >
                      Notify Me
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
