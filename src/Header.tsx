import React, { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';
import { ChevronDown, ChevronLeft, ChevronRight, Heart, Menu, Plus, ShoppingBag, X } from 'lucide-react';
import { formatNzd, DISCOUNT_PERCENT } from './products';
import { APPLIANCE_ERA, BEAUTY_ERA, ERA_NAV_LABELS, EraFilter, HEAT_PUMP_ERAS } from './productUtils';
import { pathForEra } from './collections';
import { CHRISTMAS_OFFER_TEXT, isChristmasOfferActive } from './offer';

interface HeaderProps {
  cartCount: number;
  cartTotal: number;
  cartPulse: number;
  watchlistCount: number;
  showWatchlistOnly: boolean;
  onNavigate: (path: string) => void;
  onToggleWatchlistFilter: () => void;
  onOpenCart: () => void;
  onSelectEra: (era: EraFilter) => void;
}

const ANNOUNCEMENTS = [
  ...(isChristmasOfferActive() ? [`Christmas offer: ${CHRISTMAS_OFFER_TEXT}`] : []),
  'Free tracked NZ delivery on orders NZ$100+',
  `${DISCOUNT_PERCENT}% off heat pumps, beauty tech & home appliances`,
  'Secure card checkout · NZD pricing · No hidden fees',
];

const AnnouncementBar: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % ANNOUNCEMENTS.length), 5000);
    return () => window.clearInterval(t);
  }, [paused]);

  const step = (delta: number) =>
    setIndex((i) => (i + delta + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length);

  return (
    <div
      className="bg-[#0B0B0C] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Store announcements"
      role="region"
    >
      <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-3 sm:px-6">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous announcement"
          className="p-1.5 text-white/70 transition-colors hover:text-[#E5B85B]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p key={index} className="kv-label animate-ticker-in truncate px-2 text-center text-[11px] sm:text-[12px]" aria-live="polite">
          {ANNOUNCEMENTS[index]}
        </p>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next announcement"
          className="p-1.5 text-white/70 transition-colors hover:text-[#E5B85B]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  cartTotal,
  cartPulse,
  watchlistCount,
  showWatchlistOnly,
  onNavigate,
  onToggleWatchlistFilter,
  onOpenCart,
  onSelectEra,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileHeatOpen, setMobileHeatOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const goHomeAndScroll = (era?: EraFilter) => {
    setMobileOpen(false);
    const target = era !== undefined ? pathForEra(era) : undefined;
    if (target) {
      onNavigate(target);
      return;
    }
    if (era !== undefined) onSelectEra(era);
    onNavigate('/');
    window.setTimeout(() => {
      document.getElementById('vault-catalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const linkTo = (path: string) => (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      setMobileOpen(false);
      onNavigate(path);
    }
  };

  const navItem = 'kv-label text-[#0B0B0C] transition-colors hover:text-[#9B6D16]';

  const Logo = (
    <a href="/" onClick={linkTo('/')} className="group flex items-center gap-2.5" aria-label="KantoVault NZ home">
      <span className="flex h-9 w-9 items-center justify-center bg-[#0B0B0C]">
        <BrandMark className="h-6 w-6" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[19px] font-medium uppercase tracking-[0.14em] text-[#0B0B0C]">KantoVault</span>
        <span className="mt-1 hidden text-[10px] uppercase tracking-[0.22em] text-[#6B6B6B] sm:block">
          Climate · Beauty · Home
        </span>
      </span>
    </a>
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-white">
        <AnnouncementBar />

        <div className="border-b border-[#E3E3E3] bg-white">
          <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6 lg:flex lg:h-[72px] lg:justify-between lg:px-10">
            {/* Mobile: hamburger */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="-ml-2 p-2 text-[#0B0B0C]"
              >
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Logo (centred on mobile) */}
            <div className="flex justify-center lg:justify-start">{Logo}</div>

            {/* Desktop nav */}
            <nav className="hidden flex-1 items-center gap-8 pl-12 lg:flex" aria-label="Main">
              <button type="button" onClick={() => goHomeAndScroll('All')} className={navItem}>
                Shop All
              </button>
              <div className="group relative">
                <button
                  type="button"
                  onClick={() => goHomeAndScroll('Heat Pumps')}
                  className={`${navItem} inline-flex items-center gap-1`}
                  aria-haspopup="true"
                >
                  Heat Pumps
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                </button>
                <div className="invisible absolute left-0 top-full z-50 pt-5 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="w-56 border border-[#E3E3E3] bg-white py-2">
                    <button
                      type="button"
                      onClick={() => goHomeAndScroll('Heat Pumps')}
                      className="kv-label block w-full px-5 py-2.5 text-left text-[12px] text-[#0B0B0C] hover:bg-[#F7F7F7]"
                    >
                      All Heat Pumps
                    </button>
                    {HEAT_PUMP_ERAS.map((era) => (
                      <button
                        key={era}
                        type="button"
                        onClick={() => goHomeAndScroll(era)}
                        className="kv-label block w-full px-5 py-2.5 text-left text-[12px] text-[#0B0B0C] hover:bg-[#F7F7F7]"
                      >
                        {ERA_NAV_LABELS[era]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => goHomeAndScroll(BEAUTY_ERA)} className={navItem}>
                {ERA_NAV_LABELS[BEAUTY_ERA]}
              </button>
              <button type="button" onClick={() => goHomeAndScroll(APPLIANCE_ERA)} className={navItem}>
                {ERA_NAV_LABELS[APPLIANCE_ERA]}
              </button>
              <a href="/about" onClick={linkTo('/about')} className={navItem}>
                About
              </a>
              <a href="/contact" onClick={linkTo('/contact')} className={navItem}>
                Contact
              </a>
            </nav>

            {/* Actions */}
            <div className="flex items-center justify-end gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleWatchlistFilter();
                  goHomeAndScroll();
                }}
                className={`relative p-2 transition-colors ${
                  showWatchlistOnly ? 'text-[#B91C1C]' : 'text-[#0B0B0C] hover:text-[#9B6D16]'
                }`}
                title="Show saved watchlist items"
                aria-label={`Watchlist (${watchlistCount})`}
                aria-pressed={showWatchlistOnly}
              >
                <Heart className={`h-5 w-5 ${showWatchlistOnly ? 'fill-[#DC2626]' : ''}`} strokeWidth={1.5} />
                {watchlistCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0B0B0C] px-1 text-[10px] leading-none text-white">
                    {watchlistCount}
                  </span>
                )}
              </button>

              <button
                id="vault-bag-button"
                type="button"
                onClick={onOpenCart}
                className="relative inline-flex items-center gap-2 p-2 text-[#0B0B0C] transition-colors hover:text-[#9B6D16]"
                aria-label={`Open bag (${cartCount} items)`}
              >
                <span key={`w-${cartPulse}`} className={`relative ${cartPulse > 0 ? 'inline-flex animate-cart-wiggle' : 'inline-flex'}`}>
                  <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                  <span
                    key={cartPulse}
                    className={`absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0B0B0C] px-1 text-[10px] leading-none text-white ring-2 ring-white ${
                      cartPulse > 0 ? 'animate-badge-pop' : ''
                    }`}
                  >
                    {cartCount}
                  </span>
                </span>
                {cartTotal > 0 && (
                  <span className="kv-price hidden pl-2 text-[15px] xl:inline">{formatNzd(cartTotal)}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 bg-[#0B0B0C]/45 lg:hidden"
          onClick={() => setMobileOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="animate-slide-in-left flex h-full w-[86%] max-w-sm flex-col bg-white"
          >
            <div className="flex h-16 items-center justify-between border-b border-[#E3E3E3] px-5">
              {Logo}
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="p-2">
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-2" aria-label="Mobile">
              <button
                type="button"
                onClick={() => goHomeAndScroll('All')}
                className="kv-label flex w-full items-center justify-between border-b border-[#E3E3E3] py-4 text-left"
              >
                Shop All
              </button>
              <div className="border-b border-[#E3E3E3]">
                <button
                  type="button"
                  onClick={() => setMobileHeatOpen((v) => !v)}
                  className="kv-label flex w-full items-center justify-between py-4 text-left"
                  aria-expanded={mobileHeatOpen}
                >
                  Heat Pumps
                  <Plus className={`h-4 w-4 transition-transform ${mobileHeatOpen ? 'rotate-45' : ''}`} strokeWidth={1.5} />
                </button>
                {mobileHeatOpen && (
                  <div className="pb-3">
                    <button
                      type="button"
                      onClick={() => goHomeAndScroll('Heat Pumps')}
                      className="block w-full py-2 pl-3 text-left text-[15px] text-[#3A3A3A]"
                    >
                      All Heat Pumps
                    </button>
                    {HEAT_PUMP_ERAS.map((era) => (
                      <button
                        key={era}
                        type="button"
                        onClick={() => goHomeAndScroll(era)}
                        className="block w-full py-2 pl-3 text-left text-[15px] text-[#3A3A3A]"
                      >
                        {ERA_NAV_LABELS[era]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => goHomeAndScroll(BEAUTY_ERA)}
                className="kv-label flex w-full items-center justify-between border-b border-[#E3E3E3] py-4 text-left"
              >
                {ERA_NAV_LABELS[BEAUTY_ERA]}
              </button>
              <button
                type="button"
                onClick={() => goHomeAndScroll(APPLIANCE_ERA)}
                className="kv-label flex w-full items-center justify-between border-b border-[#E3E3E3] py-4 text-left"
              >
                {ERA_NAV_LABELS[APPLIANCE_ERA]}
              </button>
              {[
                ['/about', 'About'],
                ['/shipping-returns', 'Shipping & Returns'],
                ['/contact', 'Contact'],
              ].map(([path, label]) => (
                <a
                  key={path}
                  href={path}
                  onClick={linkTo(path)}
                  className="kv-label flex w-full items-center justify-between border-b border-[#E3E3E3] py-4"
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="border-t border-[#E3E3E3] p-5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenCart();
                }}
                className="kv-btn-solid w-full"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                View Bag ({cartCount})
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
