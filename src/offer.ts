import { STORE_CONFIG } from './storeConfig';
import type { CartItem, Product } from './types';

export const CHRISTMAS_OFFER = STORE_CONFIG.christmasOffer;

/** e.g. "NZ$120 off when you buy 2 items priced NZ$500+ each" */
export const CHRISTMAS_OFFER_TEXT = `NZ$${CHRISTMAS_OFFER.discountNzd} off when you buy ${CHRISTMAS_OFFER.minItems} items priced NZ$${CHRISTMAS_OFFER.minItemPriceNzd}+ each`;

export function isChristmasOfferActive(now: number = Date.now()): boolean {
  return now >= Date.parse(CHRISTMAS_OFFER.start) && now <= Date.parse(CHRISTMAS_OFFER.end);
}

export function isChristmasOfferProduct(product: Product, now: number = Date.now()): boolean {
  return isChristmasOfferActive(now) && product.priceNzd >= CHRISTMAS_OFFER.minItemPriceNzd;
}

export interface ChristmasOfferResult {
  active: boolean;
  /** Units in the bag priced at or above the minimum item price */
  eligibleUnits: number;
  /** Discount in NZD (0 when not reached) */
  discountNzd: number;
  /** Eligible units still needed to unlock the discount */
  unitsNeeded: number;
}

/** Same rule as the checkout server: once per order, units count (2 × the same product qualifies). */
export function christmasOfferFor(items: CartItem[], now: number = Date.now()): ChristmasOfferResult {
  const active = isChristmasOfferActive(now);
  const eligibleUnits = items.reduce(
    (n, i) => n + (i.product.priceNzd >= CHRISTMAS_OFFER.minItemPriceNzd ? i.quantity : 0),
    0,
  );
  const reached = active && eligibleUnits >= CHRISTMAS_OFFER.minItems;
  return {
    active,
    eligibleUnits,
    discountNzd: reached ? CHRISTMAS_OFFER.discountNzd : 0,
    unitsNeeded: active ? Math.max(0, CHRISTMAS_OFFER.minItems - eligibleUnits) : 0,
  };
}
