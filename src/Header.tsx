import React from 'react';
import { ChevronDown, Heart, ShieldCheck, ShoppingBag } from 'lucide-react';
import { formatNzd } from './products';
import { BEAUTY_ERA, ERA_NAV_LABELS, EraFilter, HEAT_PUMP_ERAS } from './productUtils';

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
  const goHomeAndScroll = (era?: EraFilter) => {
    if (era !== undefined) onSelectEra(era);
    onNavigate('/');
    window.setTimeout(() => {
      document.getElementById('vault-catalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#ECEAE4] bg-[#FAFAF8]/92 backdrop-blur-md">
      {/* Top NZ Announcement Bar */}
      <div className="bg-[#111318] px-4 py-2 text-center text-[11px] font-medium tracking-wide text-[#F3EFE6] sm:text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-[#E5B85B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Heat Pumps &amp; Beauty Tech • Auckland, NZ
          </span>
          <span className="hidden text-[#5B5F6B] sm:inline">•</span>
          <span>Free NZ Shipping on Orders NZ$100+</span>
          <span className="hidden text-[#5B5F6B] md:inline">•</span>
          <span className="hidden md:inline">All Prices in NZD • No Hidden Fees</span>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              onNavigate('/');
            }
          }}
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111318] shadow-sm transition-transform duration-200 group-hover:scale-105">
            <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
              <rect x="12" y="24" width="40" height="26" rx="4" fill="none" stroke="#C9922B" strokeWidth="3.5" />
              <rect x="18" y="15" width="11" height="9" rx="2" fill="#C9922B" />
              <rect x="35" y="15" width="11" height="9" rx="2" fill="#C9922B" />
              <line x1="32" y1="24" x2="32" y2="50" stroke="#C9922B" strokeWidth="2.5" opacity="0.65" />
            </svg>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-lg font-semibold tracking-tight text-[#111318] sm:text-xl">
                KantoVault
              </span>
              <span className="rounded bg-[#C9922B]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[#9B6D16]">
                NZ
              </span>
            </div>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-[#6B7280] sm:block">
              Climate &amp; Beauty Tech
            </span>
          </div>
        </a>

        {/* Navigation Links */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-[#4B5563] lg:flex">
          <button
            type="button"
            onClick={() => goHomeAndScroll('All')}
            className="transition-colors hover:text-[#111318]"
          >
            Shop All
          </button>
          {/* Heat Pumps group with dropdown */}
          <div className="group relative">
            <button
              type="button"
              onClick={() => goHomeAndScroll('Heat Pumps')}
              className="inline-flex items-center gap-1 transition-colors hover:text-[#111318]"
              aria-haspopup="true"
            >
              Heat Pumps
              <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
            </button>
            <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <div className="w-48 rounded-2xl border border-[#ECEAE4] bg-white p-1.5 shadow-lg">
                {HEAT_PUMP_ERAS.map((era) => (
                  <button
                    key={era}
                    type="button"
                    onClick={() => goHomeAndScroll(era)}
                    className="block w-full rounded-xl px-3 py-2 text-left text-sm text-[#374151] transition-colors hover:bg-[#F7F5EF] hover:text-[#111318]"
                  >
                    {ERA_NAV_LABELS[era]}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => goHomeAndScroll(BEAUTY_ERA)}
            className="transition-colors hover:text-[#111318]"
          >
            {ERA_NAV_LABELS[BEAUTY_ERA]}
          </button>
          <a
            href="/about"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                onNavigate('/about');
              }
            }}
            className="transition-colors hover:text-[#111318]"
          >
            About Us
          </a>
          <a
            href="/shipping-returns"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                onNavigate('/shipping-returns');
              }
            }}
            className="transition-colors hover:text-[#111318]"
          >
            Shipping &amp; Returns
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                onNavigate('/contact');
              }
            }}
            className="transition-colors hover:text-[#111318]"
          >
            Contact
          </a>
        </nav>

        {/* Actions: Watchlist + Cart */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onToggleWatchlistFilter();
              goHomeAndScroll();
            }}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-all ${
              showWatchlistOnly
                ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#B91C1C]'
                : 'border-[#E5E2DA] bg-white text-[#374151] hover:border-[#C9922B]/60 hover:text-[#111318]'
            }`}
            title="Filter saved watchlist items"
          >
            <Heart className={`h-3.5 w-3.5 ${showWatchlistOnly ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
            <span className="hidden sm:inline">Watchlist</span>
            <span className="font-mono text-[11px]">{watchlistCount}</span>
          </button>

          <button
            id="vault-bag-button"
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2.5 rounded-full bg-[#111318] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#1F232C] active:scale-[0.98]"
          >
            <span
              key={`w-${cartPulse}`}
              className={cartPulse > 0 ? 'inline-flex animate-cart-wiggle' : 'inline-flex'}
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#E5B85B]" />
            </span>
            <span>Vault Bag</span>
            <span
              key={cartPulse}
              className={`rounded-full bg-[#C9922B] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#111318] ${
                cartPulse > 0 ? 'animate-badge-pop' : ''
              }`}
            >
              {cartCount}
            </span>
            {cartTotal > 0 && (
              <span className="hidden font-mono text-[11px] text-[#E5B85B] sm:inline">
                {formatNzd(cartTotal)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
