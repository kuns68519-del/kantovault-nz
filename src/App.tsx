import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, Heart, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, DISCOUNT_PERCENT, ERAS, PRODUCTS, formatNzd } from './products';
import { CartItem, Product, ProductCategory, ProductVariant } from './types';
import { Header } from './Header';
import { Hero } from './Hero';
import { ProductCard } from './ProductCard';
import { ProductModal } from './ProductModal';
import { ProductPage } from './ProductPage';
import { PolicyPages, PolicySlug } from './PolicyPages';
import { CartDrawer } from './CartDrawer';
import { CheckoutModal } from './CheckoutModal';
import { CheckoutSuccess } from './CheckoutSuccess';
import { TrustSection } from './TrustSection';
import { Footer } from './Footer';
import { CookieBanner } from './CookieBanner';
import { STORE_CONFIG } from './storeConfig';
import { CollectionIntro } from './CollectionIntro';
import { ChristmasBanner } from './ChristmasBanner';
import { collectionForPath, pathForEra } from './collections';
import { FilterDrawer, PRICE_TIER_OPTIONS, eraFilterLabel } from './FilterDrawer';
import { sendEvent, startHeartbeat, trackPageView } from './tracker';
import { ERA_NAV_LABELS, EraFilter, isHeatPump, matchesEraFilter } from './productUtils';

type SortOption = 'featured' | 'price-desc' | 'price-asc' | 'capacity-asc' | 'capacity-desc';
type PriceTier = 'all' | 'under-500' | '500-999' | '1000-1999' | '2000-plus';

const CART_STORAGE_KEY = 'kantovault_nz_cart_v4';
const WATCH_STORAGE_KEY = 'kantovault_nz_watch_v4';

const POLICY_SLUGS: PolicySlug[] = ['/about', '/shipping-returns', '/privacy', '/terms', '/contact'];
const CHECKOUT_SUCCESS_PATH = '/checkout/success';

interface AppLocation {
  path: string;
  color?: string;
  /** Raw query string including the leading '?', or '' */
  search: string;
}

function splitLocation(raw: string): AppLocation {
  const qIndex = raw.indexOf('?');
  const pathnamePart = qIndex >= 0 ? raw.slice(0, qIndex) : raw;
  const searchPart = qIndex >= 0 ? raw.slice(qIndex + 1) : '';
  const cleanPath = pathnamePart.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(searchPart);
  return {
    path: cleanPath,
    color: params.get('color') ?? undefined,
    search: searchPart ? `?${searchPart}` : '',
  };
}

export function App() {
  const [loc, setLoc] = useState<AppLocation>(() =>
    splitLocation(`${window.location.pathname}${window.location.search}`)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEra, setSelectedEra] = useState<EraFilter>('All');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [priceTier, setPriceTier] = useState<PriceTier>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showWatchlistOnly, setShowWatchlistOnly] = useState(false);

  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cartPulse, setCartPulse] = useState(0);

  const navigate = useCallback((to: string) => {
    const parsed = splitLocation(to);
    const fullTarget = `${parsed.path}${parsed.search}`;
    const currentFull = `${window.location.pathname.replace(/\/+$/, '') || '/'}${window.location.search}`;
    if (currentFull !== fullTarget) {
      window.history.pushState({}, '', fullTarget);
    }
    setLoc(parsed);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setLoc(splitLocation(`${window.location.pathname}${window.location.search}`));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Analytics: page view on initial load and every route change
  useEffect(() => {
    trackPageView(loc.path);
  }, [loc.path]);

  // Analytics: heartbeat while the tab is visible
  useEffect(() => startHeartbeat(), []);

  // Google Ads tag validation: /?kv_tag_test=1 fires the Purchase conversion event with value 0.
  // Visitors who didn't come from an ad click are never attributed, so this only validates the tag
  // (it does not add conversions or value to Google Ads reports).
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('kv_tag_test') !== '1') return;
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag !== 'function') return;
    for (const sendTo of STORE_CONFIG.googleAds.purchaseSendTo) {
      gtag('event', 'conversion', { send_to: sendTo, value: 0, currency: 'NZD', transaction_id: `TAGTEST-${Date.now()}` });
    }
  }, []);

  // Category landing pages: the URL decides the catalogue filter and the page title
  const prevPathRef = useRef(loc.path);
  useEffect(() => {
    const c = collectionForPath(loc.path);
    const cameFromCollection = !!collectionForPath(prevPathRef.current);
    prevPathRef.current = loc.path;
    if (!c) {
      // Leaving a category page for the home page shows the full catalogue again
      if (cameFromCollection && loc.path === '/') setSelectedEra('All');
      return;
    }
    setSelectedEra(c.era);
    setSelectedCategory('All');
    setSelectedBrand('All');
    setShowWatchlistOnly(false);
    document.title = c.seoTitle;
  }, [loc.path]);

  // Returning from a cancelled Stripe checkout: /?checkout=cancelled
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'cancelled') {
      setToastMessage('Checkout cancelled — your bag is still saved');
      params.delete('checkout');
      const rest = params.toString();
      const cleanUrl = `${window.location.pathname}${rest ? `?${rest}` : ''}`;
      window.history.replaceState({}, '', cleanUrl);
      setLoc(splitLocation(cleanUrl));
    }
  }, []);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed: { id: string; variantId?: string; quantity: number }[] = JSON.parse(saved);
      return parsed
        .map((entry) => {
          const prod = PRODUCTS.find((p) => p.id === entry.id);
          if (!prod) return null;
          const variant = entry.variantId
            ? prod.variants?.find((v) => v.id === entry.variantId)
            : prod.variants?.[0];
          const cartItem: CartItem = {
            product: prod,
            quantity: Math.min(prod.stock, entry.quantity),
            variantId: variant?.id,
            variantName: variant?.name,
            variantSku: variant?.sku,
            variantImageUrl: variant?.imageUrl,
          };
          return cartItem;
        })
        .filter((x): x is CartItem => x !== null);
    } catch {
      return [];
    }
  });

  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WATCH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(
          cart.map((c) => ({ id: c.product.id, variantId: c.variantId, quantity: c.quantity }))
        )
      );
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify(watchlist));
    } catch {
      // ignore storage quota errors
    }
  }, [watchlist]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const featuredProducts = useMemo(() => {
    const spotlightIds = ['kv-hp-ftxm35wvma', 'kv-nf-trinity-plus-starter-kit', 'kv-hp-ftxv25wvma'];
    return spotlightIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, []);

  const eraCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: PRODUCTS.length,
      'Heat Pumps': PRODUCTS.filter((p) => isHeatPump(p)).length,
    };
    for (const era of ERAS) {
      counts[era] = PRODUCTS.filter((p) => p.era === era).length;
    }
    return counts;
  }, []);

  const visibleCategories = useMemo(
    () => CATEGORIES.filter((c) => PRODUCTS.some((p) => p.category === c && matchesEraFilter(p, selectedEra))),
    [selectedEra]
  );

  const visibleBrands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of PRODUCTS) {
      if (!matchesEraFilter(p, selectedEra)) continue;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) continue;
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    }
    return Array.from(counts, ([brand, count]) => ({ brand, count })).sort((a, b) =>
      a.brand.localeCompare(b.brand)
    );
  }, [selectedEra, selectedCategory]);

  // Drop a brand selection that no longer exists in the current tab/category.
  useEffect(() => {
    if (selectedBrand !== 'All' && !visibleBrands.some((b) => b.brand === selectedBrand)) {
      setSelectedBrand('All');
    }
  }, [visibleBrands, selectedBrand]);

  const handleSelectEra = useCallback((era: EraFilter) => {
    setSelectedEra(era);
    setSelectedCategory('All');
    setSelectedBrand('All');
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (!matchesEraFilter(p, selectedEra)) return false;
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (showWatchlistOnly && !watchlist.includes(p.id)) return false;

      if (priceTier === 'under-500' && p.priceNzd >= 500) return false;
      if (priceTier === '500-999' && (p.priceNzd < 500 || p.priceNzd >= 1000)) return false;
      if (priceTier === '1000-1999' && (p.priceNzd < 1000 || p.priceNzd >= 2000)) return false;
      if (priceTier === '2000-plus' && p.priceNzd < 2000) return false;

      if (q) {
        const variantText = p.variants?.map((v) => `${v.name} ${v.sku} ${v.gtin ?? ''}`).join(' ') ?? '';
        const capacityText = p.capacityKw > 0 ? `${p.capacityKw} kw ${p.capacityKw}kw` : '';
        const hay = `${p.name} ${p.setName} ${p.era} ${p.category} ${p.specPill} ${p.color ?? ''} ${variantText} ${p.brand} ${p.mpn} ${p.gtin ?? ''} ${capacityText} ${p.shortSpec} ${p.sku} ${p.badge}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Capacity sorts only make sense for heat pumps: items without a kW rating go last.
    const byCapacity = (a: Product, b: Product, dir: 1 | -1) => {
      const aHas = a.capacityKw > 0;
      const bHas = b.capacityKw > 0;
      if (aHas !== bHas) return aHas ? -1 : 1;
      if (!aHas) return b.demandScore - a.demandScore;
      return dir * (a.capacityKw - b.capacityKw) || dir * (a.priceNzd - b.priceNzd);
    };

    return [...list].sort((a, b) => {
      if (sortBy === 'price-desc') return b.priceNzd - a.priceNzd;
      if (sortBy === 'price-asc') return a.priceNzd - b.priceNzd;
      if (sortBy === 'capacity-asc') return byCapacity(a, b, 1);
      if (sortBy === 'capacity-desc') return byCapacity(a, b, -1);
      return b.demandScore - a.demandScore || b.priceNzd - a.priceNzd;
    });
  }, [searchQuery, selectedEra, selectedCategory, selectedBrand, priceTier, sortBy, showWatchlistOnly, watchlist]);

  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedBrand !== 'All' ? 1 : 0) +
    (priceTier !== 'all' ? 1 : 0) +
    (showWatchlistOnly ? 1 : 0);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.product.priceNzd * item.quantity, 0);

  const flyToCart = (imgSrc: string, sourceEl?: HTMLElement | null) => {
    if (!sourceEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCartPulse((p) => p + 1);
      return;
    }
    const target = document.getElementById('vault-bag-button');
    if (!target) {
      setCartPulse((p) => p + 1);
      return;
    }

    const srcRect = sourceEl.getBoundingClientRect();
    const dstRect = target.getBoundingClientRect();

    const ghost = document.createElement('img');
    ghost.src = imgSrc;
    ghost.alt = '';
    ghost.style.position = 'fixed';
    ghost.style.left = `${srcRect.left}px`;
    ghost.style.top = `${srcRect.top}px`;
    ghost.style.width = `${srcRect.width}px`;
    ghost.style.height = `${srcRect.height}px`;
    ghost.style.objectFit = 'contain';
    ghost.style.backgroundColor = '#ffffff';
    ghost.style.borderRadius = '16px';
    ghost.style.zIndex = '9999';
    ghost.style.pointerEvents = 'none';
    ghost.style.boxShadow = '0 20px 40px -12px rgba(17,19,24,0.45)';
    document.body.appendChild(ghost);

    const dx = dstRect.left + dstRect.width / 2 - (srcRect.left + srcRect.width / 2);
    const dy = dstRect.top + dstRect.height / 2 - (srcRect.top + srcRect.height / 2);

    const anim = ghost.animate(
      [
        { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 90}px) scale(0.5) rotate(-8deg)`,
          opacity: 1,
          offset: 0.6,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.06) rotate(14deg)`, opacity: 0.5 },
      ],
      { duration: 720, easing: 'cubic-bezier(0.55, 0, 0.3, 1)' }
    );
    anim.onfinish = () => {
      ghost.remove();
      setCartPulse((p) => p + 1);
    };
    anim.oncancel = () => {
      ghost.remove();
    };
  };

  const addItemsToCart = (
    product: Product,
    qty = 1,
    sourceEl?: HTMLElement | null,
    variant?: ProductVariant
  ) => {
    const resolvedVariant = variant ?? product.variants?.[0];
    const vId = resolvedVariant?.id;

    setCart((prev) => {
      const existing = prev.find(
        (i) => i.product.id === product.id && (i.variantId ?? undefined) === vId
      );
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + qty);
        return prev.map((i) =>
          i.product.id === product.id && (i.variantId ?? undefined) === vId
            ? { ...i, quantity: nextQty }
            : i
        );
      }
      return [
        ...prev,
        {
          product,
          quantity: Math.min(product.stock, qty),
          variantId: resolvedVariant?.id,
          variantName: resolvedVariant?.name,
          variantSku: resolvedVariant?.sku,
          variantImageUrl: resolvedVariant?.imageUrl,
        },
      ];
    });

    flyToCart(resolvedVariant?.imageUrl ?? product.imageUrl, sourceEl);
    sendEvent({ e: 'atc', p: window.location.pathname, h: product.id, q: qty });
    const label = resolvedVariant ? `${product.name} (${resolvedVariant.name})` : product.name;
    setToastMessage(`Added ${label} (${formatNzd(product.priceNzd)}) to Vault Bag`);
  };

  const handleBuyNow = (product: Product, qty = 1, variant?: ProductVariant) => {
    addItemsToCart(product, qty, null, variant);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleUpdateQty = (productId: string, delta: number, variantId?: string) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && (item.variantId ?? undefined) === variantId
            ? { ...item, quantity: Math.min(item.product.stock, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variantId?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && (item.variantId ?? undefined) === variantId)
      )
    );
  };

  const handleToggleWatchlist = (productId: string) => {
    setWatchlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      setToastMessage(exists ? 'Removed from Watchlist' : 'Saved to Watchlist');
      return next;
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedEra('All');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setPriceTier('all');
    setSortBy('featured');
    setShowWatchlistOnly(false);
  };

  const handleCheckoutPaid = useCallback(() => {
    setCart([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
  }, []);

  const scrollToCatalog = () => {
    document.getElementById('vault-catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Match route
  const isHome = loc.path === '/';
  const matchedCollection = collectionForPath(loc.path);
  const matchedProduct = loc.path.startsWith('/product/')
    ? PRODUCTS.find((p) => p.id === loc.path.slice('/product/'.length))
    : undefined;
  const matchedPolicy = POLICY_SLUGS.includes(loc.path as PolicySlug)
    ? (loc.path as PolicySlug)
    : null;
  const isCheckoutSuccess = loc.path === CHECKOUT_SUCCESS_PATH;
  const isNotFound = !isHome && !matchedCollection && !matchedProduct && !matchedPolicy && !isCheckoutSuccess;

  return (
    <div className="min-h-screen bg-white text-[#111318]">
      <Header
        cartCount={cartCount}
        cartTotal={cartTotal}
        cartPulse={cartPulse}
        watchlistCount={watchlist.length}
        showWatchlistOnly={showWatchlistOnly}
        onNavigate={navigate}
        onToggleWatchlistFilter={() => setShowWatchlistOnly((v) => !v)}
        onOpenCart={() => setIsCartOpen(true)}
        onSelectEra={handleSelectEra}
      />

      <main>
        {matchedProduct ? (
          <ProductPage
            product={matchedProduct}
            initialColorId={loc.color}
            isWatched={watchlist.includes(matchedProduct.id)}
            onNavigate={navigate}
            onSelectEra={handleSelectEra}
            onToggleWatchlist={handleToggleWatchlist}
            onAddToCart={addItemsToCart}
            onBuyNow={handleBuyNow}
          />
        ) : isCheckoutSuccess ? (
          <CheckoutSuccess key={loc.search} onNavigate={navigate} onPaid={handleCheckoutPaid} />
        ) : matchedPolicy ? (
          <PolicyPages path={matchedPolicy} onNavigate={navigate} />
        ) : isNotFound ? (
          <section className="mx-auto max-w-2xl px-4 py-28 text-center sm:px-6">
            <span className="kv-label text-[12px] text-[#9B6D16]">Error 404</span>
            <h1 className="mt-3 text-[32px] uppercase tracking-[0.06em] text-[#0B0B0C] sm:text-[40px]">
              Page Not Found
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4B4B4B]">
              The page you requested doesn&apos;t exist on KantoVault NZ. Browse our Daikin heat pumps,
              premium beauty tech and home appliances, or visit our Contact page for assistance.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={() => navigate('/')} className="kv-btn-solid">
                Return to the Store
              </button>
              <button type="button" onClick={() => navigate('/contact')} className="kv-btn-outline">
                Contact Support
              </button>
            </div>
          </section>
        ) : (
          <>
            <ChristmasBanner onNavigate={navigate} />
            {matchedCollection ? (
              <CollectionIntro
                collection={matchedCollection}
                productCount={PRODUCTS.filter((p) => matchesEraFilter(p, matchedCollection.era)).length}
                onNavigate={navigate}
              />
            ) : (
            <Hero
              featuredProducts={featuredProducts}
              onInspectProduct={(p) => navigate(`/product/${p.id}`)}
              onExploreAll={() => {
                handleResetFilters();
                scrollToCatalog();
              }}
              onFilterEra={(era) => {
                const target = pathForEra(era);
                if (target) {
                  navigate(target);
                  return;
                }
                handleSelectEra(era);
                setShowWatchlistOnly(false);
                scrollToCatalog();
              }}
            />
            )}

            {/* Main Catalogue Section */}
            <section id="vault-catalog" className="scroll-mt-28 bg-white">
              {/* Collection header band */}
              <div className="mx-auto max-w-[1440px] px-4 pb-6 pt-14 sm:px-6 lg:px-10 lg:pt-20">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="kv-label text-[12px] text-[#9B6D16]">
                      {DISCOUNT_PERCENT}% Off · Heat Pumps, Beauty Tech &amp; Home Appliances
                    </p>
                    <h2 className="mt-3 text-[30px] uppercase leading-none tracking-[0.06em] text-[#0B0B0C] sm:text-[40px]">
                      {selectedEra === 'All' ? 'All Products' : selectedEra === 'Heat Pumps' ? 'Heat Pumps' : ERA_NAV_LABELS[selectedEra]}
                    </h2>
                    {selectedCategory !== 'All' && (
                      <p className="mt-3 text-[15px] text-[#6B6B6B]">{selectedCategory}</p>
                    )}
                  </div>

                  <div className="relative w-full md:w-80">
                    <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" strokeWidth={1.5} />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Alira X, TRINITY+, Thermomix, fridge…"
                      aria-label="Search heat pumps, beauty tech and home appliances"
                      className="w-full border-0 border-b border-[#0B0B0C] bg-transparent py-2.5 pl-7 pr-2 text-[15px] text-[#0B0B0C] placeholder-[#9A9A9A] focus:border-[#C9922B] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Quick collection tabs */}
                <div className="-mx-4 mt-8 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                  <div className="flex min-w-max gap-7 border-b border-[#E3E3E3]">
                    {(['All', 'Heat Pumps', ...ERAS] as EraFilter[]).map((era) => {
                      const active = selectedEra === era;
                      return (
                        <button
                          key={era}
                          type="button"
                          onClick={() => handleSelectEra(era)}
                          className={`kv-label -mb-px border-b-2 pb-3 text-[12px] transition-colors ${
                            active
                              ? 'border-[#0B0B0C] text-[#0B0B0C]'
                              : 'border-transparent text-[#7A7A7A] hover:text-[#0B0B0C]'
                          }`}
                          aria-pressed={active}
                        >
                          {eraFilterLabel(era)}
                          <span className="ml-1.5 text-[11px] text-[#9A9A9A]">{eraCounts[era]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Control bar */}
              <div className="sticky top-[100px] z-30 border-y border-[#E3E3E3] bg-white/95 backdrop-blur-sm lg:top-[108px]">
                <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
                  <button
                    type="button"
                    onClick={() => setIsFilterOpen(true)}
                    className="kv-label inline-flex items-center gap-2 text-[12px] text-[#0B0B0C] hover:text-[#9B6D16]"
                  >
                    <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
                    Filter &amp; Sort
                    {activeFilterCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B0B0C] px-1 text-[10px] text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-5">
                    <span className="kv-label hidden text-[12px] text-[#6B6B6B] sm:inline">
                      {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'}
                    </span>
                    <label className="relative inline-flex items-center">
                      <span className="sr-only">Sort products</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        className="kv-label cursor-pointer appearance-none border-0 bg-transparent py-2 pl-0 pr-6 text-right text-[12px] text-[#0B0B0C] focus:outline-none"
                      >
                        <option value="featured">Featured</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="capacity-asc">Heat Pump Capacity: Low to High</option>
                        <option value="capacity-desc">Heat Pump Capacity: High to Low</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-0 h-4 w-4 text-[#0B0B0C]" strokeWidth={1.5} />
                    </label>
                  </div>
                </div>
              </div>

              <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-6 sm:px-6 lg:px-10">
                {/* Active filter chips */}
                {(activeFilterCount > 0 || searchQuery) && (
                  <div className="mb-6 flex flex-wrap items-center gap-2">
                    {selectedCategory !== 'All' && (
                      <button type="button" onClick={() => setSelectedCategory('All')} className="kv-label inline-flex items-center gap-1.5 border border-[#E3E3E3] px-3 py-1.5 text-[11px] hover:border-[#0B0B0C]">
                        {selectedCategory} <X className="h-3 w-3" />
                      </button>
                    )}
                    {selectedBrand !== 'All' && (
                      <button type="button" onClick={() => setSelectedBrand('All')} className="kv-label inline-flex items-center gap-1.5 border border-[#E3E3E3] px-3 py-1.5 text-[11px] hover:border-[#0B0B0C]">
                        {selectedBrand} <X className="h-3 w-3" />
                      </button>
                    )}
                    {priceTier !== 'all' && (
                      <button type="button" onClick={() => setPriceTier('all')} className="kv-label inline-flex items-center gap-1.5 border border-[#E3E3E3] px-3 py-1.5 text-[11px] hover:border-[#0B0B0C]">
                        {PRICE_TIER_OPTIONS.find((o) => o.value === priceTier)?.label} <X className="h-3 w-3" />
                      </button>
                    )}
                    {showWatchlistOnly && (
                      <button type="button" onClick={() => setShowWatchlistOnly(false)} className="kv-label inline-flex items-center gap-1.5 border border-[#E3E3E3] px-3 py-1.5 text-[11px] text-[#B91C1C] hover:border-[#0B0B0C]">
                        <Heart className="h-3 w-3 fill-[#DC2626]" /> Watchlist <X className="h-3 w-3" />
                      </button>
                    )}
                    {searchQuery && (
                      <button type="button" onClick={() => setSearchQuery('')} className="kv-label inline-flex items-center gap-1.5 border border-[#E3E3E3] px-3 py-1.5 text-[11px] hover:border-[#0B0B0C]">
                        “{searchQuery}” <X className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="kv-label ml-1 text-[11px] text-[#0B0B0C] underline underline-offset-4 hover:text-[#9B6D16]"
                    >
                      Clear All
                    </button>
                  </div>
                )}

                {/* Product Grid or Empty State */}
                {filteredProducts.length === 0 ? (
                  <div className="bg-[#F7F7F7] px-6 py-20 text-center">
                    <p className="text-[20px] uppercase tracking-[0.06em] text-[#0B0B0C]">No products match those filters</p>
                    <p className="mt-2 text-[15px] text-[#6B6B6B]">
                      Try broadening your collection, price range, or search keyword.
                    </p>
                    <button type="button" onClick={handleResetFilters} className="kv-btn-solid mt-7">
                      <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                      Show All {PRODUCTS.length} Products
                    </button>
                  </div>
                ) : (
                  <div
                    key={selectedEra + selectedCategory + selectedBrand + priceTier + sortBy}
                    className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
                  >
                    {filteredProducts.map((product, i) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        index={i}
                        isWatched={watchlist.includes(product.id)}
                        onNavigate={navigate}
                        onToggleWatchlist={handleToggleWatchlist}
                        onInspect={(p) => setInspectedProduct(p)}
                        onAddToCart={(p, el, variant) => addItemsToCart(p, 1, el, variant)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            <FilterDrawer
              isOpen={isFilterOpen}
              onClose={() => setIsFilterOpen(false)}
              resultCount={filteredProducts.length}
              selectedEra={selectedEra}
              onSelectEra={handleSelectEra}
              eraCounts={eraCounts}
              categories={visibleCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              brands={visibleBrands}
              selectedBrand={selectedBrand}
              onSelectBrand={setSelectedBrand}
              priceTier={priceTier}
              onSelectPriceTier={setPriceTier}
              showWatchlistOnly={showWatchlistOnly}
              onToggleWatchlistOnly={() => setShowWatchlistOnly((v) => !v)}
              watchlistCount={watchlist.length}
              onClear={handleResetFilters}
            />

            <TrustSection />
          </>
        )}
      </main>

      <Footer onNavigate={navigate} onSelectEra={handleSelectEra} />

      {/* Modals & Drawers */}
      <ProductModal
        product={inspectedProduct}
        isWatched={inspectedProduct ? watchlist.includes(inspectedProduct.id) : false}
        onClose={() => setInspectedProduct(null)}
        onNavigate={navigate}
        onToggleWatchlist={handleToggleWatchlist}
        onAddToCart={(p, qty, el, variant) => addItemsToCart(p, qty, el, variant)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cart}
        onClose={() => setIsCheckoutOpen(false)}
        onNavigate={navigate}
      />

      {/* Cookie consent bar */}
      <CookieBanner onNavigate={navigate} />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="animate-fade-up fixed bottom-5 left-5 z-[60] flex max-w-[calc(100vw-2.5rem)] items-center gap-2.5 bg-[#0B0B0C] px-5 py-3.5 text-[13px] tracking-[0.02em] text-white shadow-xl sm:max-w-md"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E5B85B]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
