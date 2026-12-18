import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Product } from './types';
import { DISCOUNT_PERCENT, PRODUCTS, formatNzd } from './products';
import { APPLIANCE_ERA, BEAUTY_ERA, EraFilter, getProductTypeLabel, isAppliance, isBeauty, isHeatPump } from './productUtils';

const splitPrices = PRODUCTS.filter((p) => p.era === 'Split System Heat Pumps').map((p) => p.priceNzd);
const splitFromPrice = splitPrices.length > 0 ? Math.min(...splitPrices) : 0;
const beautyPrices = PRODUCTS.filter((p) => isBeauty(p)).map((p) => p.priceNzd);
const beautyFromPrice = beautyPrices.length > 0 ? Math.min(...beautyPrices) : 0;
const heatPumpCount = PRODUCTS.filter((p) => isHeatPump(p)).length;
const beautyCount = PRODUCTS.filter((p) => isBeauty(p)).length;
const applianceCount = PRODUCTS.filter((p) => isAppliance(p)).length;
const applianceTileProduct =
  PRODUCTS.find((p) => isAppliance(p) && p.category === 'Kitchen Machines' && /kitchenaid/i.test(p.brand)) ??
  PRODUCTS.find((p) => isAppliance(p));

const heatTileProduct =
  PRODUCTS.find((p) => p.id === 'kv-hp-ftxm35wvma') ?? PRODUCTS.find((p) => isHeatPump(p));
const beautyTileProduct =
  PRODUCTS.find((p) => isBeauty(p) && p.category === 'LED Light Therapy') ??
  PRODUCTS.find((p) => p.id === 'kv-nf-trinity-plus-starter-kit') ??
  PRODUCTS.find((p) => isBeauty(p));

interface HeroProps {
  featuredProducts: Product[];
  onInspectProduct: (product: Product) => void;
  onExploreAll: () => void;
  onFilterEra: (era: EraFilter) => void;
}

export const Hero: React.FC<HeroProps> = ({ featuredProducts, onInspectProduct, onExploreAll, onFilterEra }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || featuredProducts.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % featuredProducts.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, featuredProducts.length]);

  const activeProduct = featuredProducts[activeIndex] ?? featuredProducts[0];

  // Preload all featured + category-tile images so slide switches are instant
  useEffect(() => {
    const urls = [...featuredProducts.map((p) => p.imageUrl), heatTileProduct?.imageUrl, beautyTileProduct?.imageUrl];
    urls.forEach((u) => {
      if (u) {
        const img = new Image();
        img.decoding = 'async';
        img.src = u;
      }
    });
  }, [featuredProducts]);

  return (
    <section id="top" className="bg-white">
      <div className="mx-auto grid max-w-[1440px] items-stretch gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:pb-20 lg:pt-20">
        {/* Editorial copy */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="kv-label text-[12px] text-[#9B6D16]">
            Auckland, NZ · Nationwide Delivery · {DISCOUNT_PERCENT}% Off
          </p>

          <h1 className="mt-6 text-[40px] uppercase leading-[1.02] tracking-[0.04em] text-[#0B0B0C] sm:text-[56px] xl:text-[68px]">
            Comfort at home.
            <span className="mt-2 block font-serif text-[38px] normal-case italic leading-[1.05] tracking-normal text-[#9B6D16] sm:text-[52px] xl:text-[62px]">
              Confidence in your skin.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-[16px] leading-relaxed text-[#4B4B4B] sm:text-[17px]">
            Three specialist ranges, one New Zealand store: brand-new Daikin heat pumps and air
            conditioning (supply only), genuine beauty tech — LED masks, microcurrent and facial
            devices from brands like NuFACE, FOREO, LYMA and Therabody — and home appliances &amp;
            smart home from Bosch, Liebherr, Samsung, LG, Dyson, KitchenAid and more, with
            transparent NZD pricing and nationwide delivery from Auckland.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button type="button" onClick={onExploreAll} className="kv-btn-solid">
              Shop All {PRODUCTS.length} Products
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => onFilterEra('Heat Pumps')} className="kv-btn-outline">
              Heat Pumps
            </button>
            <button type="button" onClick={() => onFilterEra(BEAUTY_ERA)} className="kv-btn-outline">
              Beauty Tech
            </button>
            <button type="button" onClick={() => onFilterEra(APPLIANCE_ERA)} className="kv-btn-outline">
              Home Appliances
            </button>
          </div>

          <dl className="mt-12 grid max-w-xl grid-cols-3 border-t border-[#E3E3E3] pt-6">
            <div>
              <dt className="kv-label text-[11px] text-[#6B6B6B]">Split Systems From</dt>
              <dd className="kv-price mt-2 text-[24px] text-[#0B0B0C]">{formatNzd(splitFromPrice)}</dd>
            </div>
            <div className="border-l border-[#E3E3E3] pl-5">
              <dt className="kv-label text-[11px] text-[#6B6B6B]">Beauty Tech From</dt>
              <dd className="kv-price mt-2 text-[24px] text-[#0B0B0C]">{formatNzd(beautyFromPrice)}</dd>
            </div>
            <div className="border-l border-[#E3E3E3] pl-5">
              <dt className="kv-label text-[11px] text-[#6B6B6B]">All Ranges</dt>
              <dd className="kv-price mt-2 text-[24px] text-[#9B6D16]">{DISCOUNT_PERCENT}% Off</dd>
            </div>
          </dl>
        </div>

        {/* Featured spotlight */}
        <div className="lg:col-span-6">
          {activeProduct && (
            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="flex h-full flex-col bg-[#F2F2F2]"
            >
              <div className="flex items-center justify-between px-5 pt-5 sm:px-7 sm:pt-6">
                <span className="kv-label bg-[#0B0B0C] px-3 py-1.5 text-[11px] text-[#E5B85B]">
                  {isHeatPump(activeProduct) ? 'Featured Heat Pump' : 'Featured Beauty Tech'}
                </span>
                <span className="kv-label text-[11px] text-[#6B6B6B]">
                  {activeProduct.specPill} · {getProductTypeLabel(activeProduct)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onInspectProduct(activeProduct)}
                className="group relative flex aspect-[5/4] w-full items-center justify-center overflow-hidden px-10 py-6"
                aria-label={`View ${activeProduct.name}`}
              >
                <img
                  key={activeProduct.id}
                  src={activeProduct.imageUrl}
                  alt={activeProduct.name}
                  width={700}
                  height={560}
                  className="kv-media animate-fade-up h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </button>

              <div key={activeProduct.id} className="animate-fade-up px-5 pb-5 text-center sm:px-7">
                <p className="kv-label text-[11px] text-[#6B6B6B]">{activeProduct.brand}</p>
                <h2 className="mx-auto mt-2 line-clamp-2 max-w-md text-[15px] uppercase leading-5 tracking-[0.04em] text-[#0B0B0C]">
                  {activeProduct.name}
                </h2>
                <div className="mt-3 flex items-baseline justify-center gap-2">
                  <span className="kv-price text-[24px] text-[#0B0B0C]">{formatNzd(activeProduct.priceNzd)}</span>
                  {activeProduct.compareAtNzd > activeProduct.priceNzd && (
                    <span className="kv-price text-[15px] text-[#999999] line-through">
                      {formatNzd(activeProduct.compareAtNzd)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onInspectProduct(activeProduct)}
                  className="kv-btn-outline mx-auto mt-5 h-10 min-h-10 w-full max-w-xs"
                >
                  View Details
                </button>
              </div>

              <div className="mt-auto grid grid-cols-3 border-t border-[#E3E3E3]">
                {featuredProducts.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`border-t-2 px-3 py-3.5 text-left transition-colors ${
                      idx === activeIndex
                        ? 'border-[#0B0B0C] bg-white text-[#0B0B0C]'
                        : 'border-transparent text-[#6B6B6B] hover:bg-white/60'
                    } ${idx > 0 ? 'border-l border-l-[#E3E3E3]' : ''}`}
                    aria-pressed={idx === activeIndex}
                  >
                    <div className="truncate text-[11px] uppercase tracking-[0.08em]">{item.specPill}</div>
                    <div className="truncate text-[13px]">{item.brand}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Shop by category split banner */}
      <div className="mx-auto grid max-w-[1440px] gap-2 px-4 pb-6 sm:grid-cols-2 sm:gap-4 sm:px-6 lg:grid-cols-3 lg:px-10">
        {[
          {
            era: 'Heat Pumps' as EraFilter,
            title: 'Heat Pumps',
            sub: `Daikin split, multi-split & VRV · ${heatPumpCount} products`,
            product: heatTileProduct,
          },
          {
            era: BEAUTY_ERA as EraFilter,
            title: 'Beauty Tech',
            sub: `LED, microcurrent & facial devices · ${beautyCount} products`,
            product: beautyTileProduct,
          },
          {
            era: APPLIANCE_ERA as EraFilter,
            title: 'Home Appliances',
            sub: `Fridges, kitchen, vacuums & smart home · ${applianceCount} products`,
            product: applianceTileProduct,
          },
        ].map((tile) => (
          <button
            key={tile.title}
            type="button"
            onClick={() => onFilterEra(tile.era)}
            className="group grid grid-cols-[1fr_auto] items-center gap-4 bg-[#F2F2F2] p-6 text-left sm:p-8"
          >
            <div>
              <p className="kv-label text-[11px] text-[#9B6D16]">Shop by category</p>
              <h3 className="mt-2 text-[26px] uppercase tracking-[0.06em] text-[#0B0B0C] sm:text-[30px]">
                {tile.title}
              </h3>
              <p className="mt-1.5 text-[14px] text-[#6B6B6B]">{tile.sub}</p>
              <span className="kv-label mt-5 inline-flex items-center gap-2 border-b border-[#0B0B0C] pb-1 text-[12px] text-[#0B0B0C]">
                Shop Now
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
              </span>
            </div>
            {tile.product && (
              <img
                src={tile.product.imageUrl}
                alt=""
                width={220}
                height={220}
                loading="eager"
                className="kv-media h-28 w-28 object-contain transition-transform duration-500 group-hover:scale-105 sm:h-36 sm:w-36 lg:h-44 lg:w-44"
              />
            )}
          </button>
        ))}
      </div>
    </section>
  );
};
