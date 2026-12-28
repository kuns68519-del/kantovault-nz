// Product catalogue: home appliances & smart home (product data in productsAppliances.ts).
// Prices: compareAtNzd = regular price; priceNzd is recalculated in PRODUCTS below as regular price − DISCOUNT_PERCENT.
import { Product, ProductCategory } from './types';
import { APPLIANCE_PRODUCTS } from './productsAppliances';
import { categoriesForGroup } from './productUtils';

export const DISCOUNT_PERCENT = 10;

// Selling price = regular price minus DISCOUNT_PERCENT (applied here so the site, checkout, JSON-LD and the GMC feed all agree).
const withStoreDiscount = (p: Product): Product => ({
  ...p,
  priceNzd: Math.round((p.compareAtNzd * (100 - DISCOUNT_PERCENT)) / 100),
});

export const PRODUCTS: Product[] = APPLIANCE_PRODUCTS.map(withStoreDiscount);

/** All sub-categories, ordered by category group. */
export const CATEGORIES: ProductCategory[] = categoriesForGroup('All');

export function formatNzd(amount: number): string {
  const cents = Math.round(amount * 100) % 100 !== 0;
  return `NZ$${amount.toLocaleString('en-NZ', cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : undefined)}`;
}
