import React, { useState } from 'react';
import { Award, Lock, Mail, Minus, PackageCheck, Plus, RefreshCw, Truck } from 'lucide-react';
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
    body: 'Heat pumps & home appliances: unused, uninstalled and in original packaging. Beauty tech & skincare: unopened, unused and sealed (hygiene). NZ$0 restocking fee; faulty items handled under the Consumer Guarantees Act.',
  },
  {
    icon: Lock,
    title: 'Secure Card Payments',
    body: 'Pay in NZD by Visa, Mastercard, American Express, Apple Pay or Google Pay through Stripe secure checkout — we never see or store your card details.',
  },
  {
    icon: PackageCheck,
    title: 'Genuine, Brand-New Stock',
    body: 'Brand-new Daikin heat pumps (supply only — installed separately by a licensed installer), genuine beauty tech from brands like NuFACE, FOREO, LYMA and Therabody, and home appliances from Bosch, Siemens, Samsung, Miele and more, in original packaging.',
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
    <section id="authentication" className="border-t border-[#E3E3E3] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="max-w-3xl">
          <p className="kv-label inline-flex items-center gap-2 text-[12px] text-[#9B6D16]">
            <Award className="h-4 w-4" strokeWidth={1.5} />
            The KantoVault Promise
          </p>
          <h2 className="mt-4 text-[28px] uppercase leading-tight tracking-[0.05em] text-[#0B0B0C] sm:text-[36px]">
            Comfort at home,{' '}
            <span className="font-serif normal-case italic tracking-normal text-[#9B6D16]">confidence in your skin.</span>
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[#4B4B4B]">
            Whether you&apos;re heating a bedroom with a compact Daikin split system or adding an LED
            mask or microcurrent device to your routine, every product is brand new with transparent
            NZD pricing — now {DISCOUNT_PERCENT}% off across both ranges.
          </p>
        </div>

        {/* 4 Pillars */}
        <div className="mt-12 grid gap-px bg-[#E3E3E3] sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-[#F7F7F7] p-7">
              <Icon className="h-6 w-6 text-[#9B6D16]" strokeWidth={1.25} />
              <h3 className="kv-label mt-5 text-[14px] text-[#0B0B0C]">{title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-[#4B4B4B]">{body}</p>
            </div>
          ))}
        </div>

        {/* FAQ + Restock alert */}
        <div className="mt-16 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h3 className="text-[22px] uppercase tracking-[0.06em] text-[#0B0B0C] sm:text-[26px]">
              Frequently Asked Questions
            </h3>
            <div className="mt-6 border-t border-[#0B0B0C]">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="border-b border-[#E3E3E3]">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left text-[15px] text-[#0B0B0C] sm:text-[16px]"
                      aria-expanded={isOpen}
                    >
                      <span>{item.q}</span>
                      {isOpen ? (
                        <Minus className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                      ) : (
                        <Plus className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                      )}
                    </button>
                    {isOpen && (
                      <p className="animate-fade-up pb-6 pr-10 text-[15px] leading-relaxed text-[#4B4B4B]">{item.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between bg-[#F2F2F2] p-8 sm:p-10">
              <div>
                <span className="kv-label inline-flex items-center gap-2 bg-[#0B0B0C] px-3 py-1.5 text-[11px] text-[#E5B85B]">
                  <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                  New Arrivals
                </span>
                <h3 className="mt-6 text-[24px] uppercase leading-tight tracking-[0.05em] text-[#0B0B0C]">
                  Be first to hear about new models and restocks.
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#4B4B4B]">
                  Get updates when popular Daikin heat pumps, beauty tech from NuFACE, FOREO and LYMA,
                  and home appliances are back in stock.
                </p>
              </div>

              <form onSubmit={handleSubscribe} className="mt-8">
                {subscribed ? (
                  <div className="border border-[#0B0B0C] bg-white px-4 py-3 text-[14px] text-[#0B0B0C]">
                    You&apos;re on the KantoVault NZ update list. We&apos;ll email you when new
                    models and restocks arrive.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <label htmlFor="restock-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="restock-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.co.nz"
                      className="h-11 flex-1 border border-[#0B0B0C] bg-white px-4 text-[15px] text-[#0B0B0C] placeholder-[#9A9A9A] focus:outline-none"
                    />
                    <button type="submit" className="kv-btn-solid h-11 min-h-11">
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
