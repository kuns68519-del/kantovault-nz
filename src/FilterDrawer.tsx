import React, { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { ProductCategory } from './types';
import { CATEGORY_GROUPS, GroupFilter, groupFilterLabel } from './productUtils';

export type PriceTierValue = 'all' | 'under-500' | '500-999' | '1000-1999' | '2000-plus';

export const PRICE_TIER_OPTIONS: { value: PriceTierValue; label: string }[] = [
  { value: 'all', label: 'All Prices' },
  { value: 'under-500', label: 'Under NZ$500' },
  { value: '500-999', label: 'NZ$500 – NZ$999' },
  { value: '1000-1999', label: 'NZ$1,000 – NZ$1,999' },
  { value: '2000-plus', label: 'NZ$2,000+' },
];

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  resultCount: number;
  selectedGroup: GroupFilter;
  onSelectGroup: (group: GroupFilter) => void;
  groupCounts: Record<string, number>;
  categories: ProductCategory[];
  selectedCategory: ProductCategory | 'All';
  onSelectCategory: (cat: ProductCategory | 'All') => void;
  brands: { brand: string; count: number }[];
  selectedBrand: string;
  onSelectBrand: (brand: string) => void;
  priceTier: PriceTierValue;
  onSelectPriceTier: (tier: PriceTierValue) => void;
  showWatchlistOnly: boolean;
  onToggleWatchlistOnly: () => void;
  watchlistCount: number;
  onClear: () => void;
}

const Section: React.FC<{ title: string; defaultOpen?: boolean; children: React.ReactNode }> = ({
  title,
  defaultOpen = true,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#E3E3E3]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="kv-label flex w-full items-center justify-between py-5 text-left text-[#0B0B0C]"
        aria-expanded={open}
      >
        {title}
        {open ? <Minus className="h-4 w-4" strokeWidth={1.5} /> : <Plus className="h-4 w-4" strokeWidth={1.5} />}
      </button>
      {open && <div className="pb-5">{children}</div>}
    </div>
  );
};

const Option: React.FC<{
  checked: boolean;
  onSelect: () => void;
  label: string;
  count?: number;
  name: string;
}> = ({ checked, onSelect, label, count, name }) => (
  <label className="flex cursor-pointer items-center gap-3 py-1.5 text-[15px] text-[#2A2A2A] hover:text-[#0B0B0C]">
    <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
    <span
      className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#C9922B] ${
        checked ? 'border-[#0B0B0C] bg-[#0B0B0C]' : 'border-[#9A9A9A] bg-white'
      }`}
      aria-hidden="true"
    >
      {checked && <span className="h-1.5 w-1.5 bg-white" />}
    </span>
    <span className="flex-1">{label}</span>
    {count !== undefined && <span className="text-[13px] text-[#8A8A8A]">({count})</span>}
  </label>
);

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  isOpen,
  onClose,
  resultCount,
  selectedGroup,
  onSelectGroup,
  groupCounts,
  categories,
  selectedCategory,
  onSelectCategory,
  brands,
  selectedBrand,
  onSelectBrand,
  priceTier,
  onSelectPriceTier,
  showWatchlistOnly,
  onToggleWatchlistOnly,
  watchlistCount,
  onClear,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const groupOptions: GroupFilter[] = ['All', ...CATEGORY_GROUPS.map((g) => g.name)];

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 bg-[#0B0B0C]/45"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Filter and sort"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-in-left flex h-full w-full max-w-[420px] flex-col bg-white"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E3E3E3] px-6">
          <h2 className="kv-label text-[14px] text-[#0B0B0C]">Filter</h2>
          <button type="button" onClick={onClose} aria-label="Close filters" className="-mr-2 p-2 text-[#0B0B0C]">
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-10">
          <Section title="Category">
            {groupOptions.map((group) => (
              <Option
                key={group}
                name="kv-collection"
                checked={selectedGroup === group}
                onSelect={() => onSelectGroup(group)}
                label={group === 'All' ? groupFilterLabel(group) : group}
                count={groupCounts[group]}
              />
            ))}
          </Section>

          {categories.length > 1 && (
            <Section title="Product Type">
              <Option
                name="kv-category"
                checked={selectedCategory === 'All'}
                onSelect={() => onSelectCategory('All')}
                label="All Types"
              />
              {categories.map((cat) => (
                <Option
                  key={cat}
                  name="kv-category"
                  checked={selectedCategory === cat}
                  onSelect={() => onSelectCategory(cat)}
                  label={cat}
                />
              ))}
            </Section>
          )}

          {brands.length > 1 && (
            <Section title="Brand" defaultOpen={false}>
              <Option
                name="kv-brand"
                checked={selectedBrand === 'All'}
                onSelect={() => onSelectBrand('All')}
                label="All Brands"
              />
              {brands.map(({ brand, count }) => (
                <Option
                  key={brand}
                  name="kv-brand"
                  checked={selectedBrand === brand}
                  onSelect={() => onSelectBrand(brand)}
                  label={brand}
                  count={count}
                />
              ))}
            </Section>
          )}

          <Section title="Price" defaultOpen={false}>
            {PRICE_TIER_OPTIONS.map((opt) => (
              <Option
                key={opt.value}
                name="kv-price"
                checked={priceTier === opt.value}
                onSelect={() => onSelectPriceTier(opt.value)}
                label={opt.label}
              />
            ))}
          </Section>

          <Section title="Watchlist" defaultOpen={false}>
            <label className="flex cursor-pointer items-center justify-between py-1.5 text-[15px] text-[#2A2A2A]">
              <span>Show saved items only ({watchlistCount})</span>
              <input type="checkbox" checked={showWatchlistOnly} onChange={onToggleWatchlistOnly} className="peer sr-only" />
              <span
                className={`relative h-5 w-9 rounded-full transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#C9922B] ${
                  showWatchlistOnly ? 'bg-[#0B0B0C]' : 'bg-[#CFCFCF]'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                    showWatchlistOnly ? 'translate-x-[18px]' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </label>
          </Section>
        </div>

        {/* Sticky footer */}
        <div className="flex shrink-0 items-center gap-6 border-t border-[#E3E3E3] px-6 py-4">
          <button
            type="button"
            onClick={onClear}
            className="kv-label text-[#0B0B0C] underline underline-offset-4 hover:text-[#9B6D16]"
          >
            Clear
          </button>
          <button type="button" onClick={onClose} className="kv-btn-outline flex-1">
            Show {resultCount} {resultCount === 1 ? 'Result' : 'Results'}
          </button>
        </div>
      </aside>
    </div>
  );
};
