import React, { useState } from 'react';
import { BrandMark } from './BrandMark';
import { ArrowRight, Mail, MapPin, Plus } from 'lucide-react';
import { Era } from './types';
import { DISCOUNT_PERCENT, ERAS } from './products';
import { STORE_CONFIG } from './storeConfig';
import { ERA_NAV_LABELS } from './productUtils';
import { openCookieSettings } from './CookieBanner';
import { pathForEra } from './collections';

interface FooterProps {
  onNavigate: (path: string) => void;
  onSelectEra: (era: Era) => void;
}

const FooterColumn: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10 md:border-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-4 text-left md:pointer-events-none md:py-0"
        aria-expanded={open}
      >
        <span className="kv-label text-[13px] text-white">{title}</span>
        <Plus className={`h-4 w-4 text-white/70 transition-transform md:hidden ${open ? 'rotate-45' : ''}`} strokeWidth={1.5} />
      </button>
      <div className={`${open ? 'block' : 'hidden'} pb-5 md:mt-5 md:block md:pb-0`}>{children}</div>
    </div>
  );
};

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectEra }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    if (!e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const linkClass = 'text-[15px] text-white/70 transition-colors hover:text-[#E5B85B]';

  return (
    <footer className="relative overflow-hidden bg-[#0B0B0C] text-white">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-14 sm:px-6 lg:px-10 lg:pt-20">
        <div className="grid gap-0 md:grid-cols-2 md:gap-10 lg:grid-cols-12">
          {/* Company */}
          <div className="lg:col-span-3">
            <FooterColumn title="Company">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center border border-white/15">
                  <BrandMark className="h-6 w-6" />
                </span>
                <span className="text-[17px] uppercase tracking-[0.14em]">{STORE_CONFIG.storeName}</span>
              </div>
              <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-white/60">
                Aotearoa&apos;s online store for Daikin heat pumps &amp; air conditioning (supply only),
                genuine premium beauty tech &amp; skincare, and home appliances &amp; smart home tech —
                {DISCOUNT_PERCENT}% off, delivered nationwide from Auckland.
              </p>
              <div className="mt-5 space-y-2 text-[14px] text-white/70">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9922B]" strokeWidth={1.5} />
                  <span>
                    {STORE_CONFIG.address.street}, {STORE_CONFIG.address.city}{' '}
                    {STORE_CONFIG.address.postcode}, {STORE_CONFIG.address.country}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[#C9922B]" strokeWidth={1.5} />
                  <a href={`mailto:${STORE_CONFIG.supportEmail}`} className="hover:text-white">
                    {STORE_CONFIG.supportEmail}
                  </a>
                </div>
              </div>
            </FooterColumn>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 lg:col-start-5">
            <FooterColumn title="Shop">
              <ul className="space-y-3">
                {ERAS.map((era) => (
                  <li key={era}>
                    <button
                      type="button"
                      onClick={() => {
                        const target = pathForEra(era);
                        if (target) {
                          onNavigate(target);
                          return;
                        }
                        onSelectEra(era);
                        onNavigate('/');
                        window.setTimeout(() => {
                          document.getElementById('vault-catalog')?.scrollIntoView({ behavior: 'smooth' });
                        }, 60);
                      }}
                      className={`${linkClass} text-left`}
                    >
                      {ERA_NAV_LABELS[era]}
                    </button>
                  </li>
                ))}
              </ul>
            </FooterColumn>
          </div>

          {/* Support */}
          <div className="lg:col-span-2">
            <FooterColumn title="Support">
              <ul className="space-y-3">
                {[
                  ['/about', 'About Us'],
                  ['/shipping-returns', 'Shipping & Returns'],
                  ['/privacy', 'Privacy Policy'],
                  ['/terms', 'Terms of Service'],
                  ['/contact', 'Contact Us'],
                ].map(([path, label]) => (
                  <li key={path}>
                    <a href={path} onClick={(e) => handleLinkClick(e, path)} className={linkClass}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </FooterColumn>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <FooterColumn title="Newsletter">
              <p className="text-[14px] leading-relaxed text-white/60">
                New arrivals, restocks and member-only offers — straight to your inbox.
              </p>
              {subscribed ? (
                <p className="mt-5 border border-[#C9922B]/50 px-4 py-3 text-[14px] text-[#E5B85B]">
                  Thanks — you&apos;re on the KantoVault NZ update list.
                </p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!email.trim()) return;
                    setSubscribed(true);
                    setEmail('');
                  }}
                  className="mt-5 flex border-b border-white/60 focus-within:border-[#E5B85B]"
                >
                  <label htmlFor="footer-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="flex-1 bg-transparent py-3 text-[15px] text-white placeholder-white/40 focus:outline-none"
                  />
                  <button type="submit" aria-label="Subscribe" className="px-2 text-white transition-colors hover:text-[#E5B85B]">
                    <ArrowRight className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </form>
              )}

              <div className="mt-7 flex flex-wrap gap-2">
                {['Visa', 'Mastercard', 'Amex', 'Apple Pay', 'Google Pay', 'Stripe'].map((pill) => (
                  <span key={pill} className="kv-label border border-white/20 px-2.5 py-1 text-[10px] text-white/70">
                    {pill}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-white/45">
                All prices in New Zealand Dollars (NZD). Secure card payments processed by Stripe.
              </p>
            </FooterColumn>
          </div>
        </div>

        {/* Legal bar */}
        <div className="relative z-10 mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-[12px] text-white/50 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {[
              ['/privacy', 'Privacy'],
              ['/terms', 'Terms'],
              ['/shipping-returns', 'Shipping & Returns'],
            ].map(([path, label]) => (
              <a key={path} href={path} onClick={(e) => handleLinkClick(e, path)} className="kv-label text-[11px] hover:text-white">
                {label}
              </a>
            ))}
            <button type="button" onClick={openCookieSettings} className="kv-label text-[11px] hover:text-white">
              Cookie settings
            </button>
          </div>
          <p>
            © {new Date().getFullYear()} {STORE_CONFIG.storeName}. Independent New Zealand retailer of heat pumps,
            air conditioning, beauty tech &amp; home appliances.
          </p>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden px-4 pb-2 text-right leading-[0.8] sm:px-6 lg:px-10 lg:pb-4"
      >
        <span className="block translate-y-[12%] whitespace-nowrap text-[13.5vw] font-medium uppercase tracking-[0.01em] text-[#C9922B]/[0.12] lg:text-[12.5vw] 2xl:text-[180px]">
          KantoVault
        </span>
      </div>
    </footer>
  );
};
