import { STORE_CONFIG } from './storeConfig';
import type { CartItem, Product } from './types';

export const CHRISTMAS_OFFER = STORE_CONFIG.christmasOffer;

/** e.g. "Buy any 2 or more items and save an extra 30% on your order" */
export const CHRISTMAS_OFFER_TEXT = `Buy any ${CHRISTMAS_OFFER.minItems} or more items and save an extra ${CHRISTMAS_OFFER.percentOff}% on your order`;

export function isChristmasOfferActive(now: number = Date.now()): boolean {
  return now >= Date.parse(CHRISTMAS_OFFER.start) && now <= Date.parse(CHRISTMAS_OFFER.end);
}

export function isChristmasOfferProduct(product: Product, now: number = Date.now()): boolean {
  return isChristmasOfferActive(now) && product.priceNzd >= CHRISTMAS_OFFER.minItemPriceNzd;
}

export interface ChristmasOfferResult {
  active: boolean;
  /** Units in the bag that count towards the offer */
  eligibleUnits: number;
  /** Discount in NZD, to the cent (0 when not reached) */
  discountNzd: number;
  /** Items still needed to unlock the offer */
  unitsNeeded: number;
}

/**
 * Same rule as the checkout server: an extra percentage off the merchandise subtotal (shipping excluded),
 * once per order, as soon as the bag holds the minimum number of items (2 × the same product qualifies).
 */
export function christmasOfferFor(items: CartItem[], now: number = Date.now()): ChristmasOfferResult {
  const active = isChristmasOfferActive(now);
  const eligible = items.filter((i) => i.product.priceNzd >= CHRISTMAS_OFFER.minItemPriceNzd);
  const eligibleUnits = eligible.reduce((n, i) => n + i.quantity, 0);
  const reached = active && eligibleUnits >= CHRISTMAS_OFFER.minItems;
  const subtotalCents = items.reduce((s, i) => s + Math.round(i.product.priceNzd * 100) * i.quantity, 0);
  const discountCents = reached ? Math.round((subtotalCents * CHRISTMAS_OFFER.percentOff) / 100) : 0;
  return {
    active,
    eligibleUnits,
    discountNzd: discountCents / 100,
    unitsNeeded: active ? Math.max(0, CHRISTMAS_OFFER.minItems - eligibleUnits) : 0,
  };
}
