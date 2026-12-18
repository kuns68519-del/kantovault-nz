import { Era, Product } from './types';

export const BEAUTY_ERA: Era = 'Beauty Tech & Skincare';
export const APPLIANCE_ERA: Era = 'Home Appliances & Smart Home';
export const HEAT_PUMP_ERAS: Era[] = ['Split System Heat Pumps', 'Multi-Split Systems', 'VRV Systems'];

/** Catalog filter: a specific era, all products, or the whole heat pump group. */
export type EraFilter = Era | 'All' | 'Heat Pumps';

export function matchesEraFilter(product: Product, filter: EraFilter): boolean {
  if (filter === 'All') return true;
  if (filter === 'Heat Pumps') return isHeatPump(product);
  return product.era === filter;
}

export const ERA_NAV_LABELS: Record<Era, string> = {
  'Split System Heat Pumps': 'Split Systems',
  'Multi-Split Systems': 'Multi-Split',
  'VRV Systems': 'VRV',
  'Beauty Tech & Skincare': 'Beauty Tech',
  'Home Appliances & Smart Home': 'Home Appliances',
};

export function isHeatPump(product: Product): boolean {
  return HEAT_PUMP_ERAS.includes(product.era);
}

export function isBeauty(product: Product): boolean {
  return product.era === BEAUTY_ERA;
}

export function isAppliance(product: Product): boolean {
  return product.era === APPLIANCE_ERA;
}

export function getSpec(product: Product, label: string): string | undefined {
  const target = label.toLowerCase();
  return product.specs.find((s) => s.label.toLowerCase() === target)?.value;
}

/** Compatibility notice for device attachments (derived from the 'Compatible with' spec). */
export function getCompatibilityNote(product: Product): string | null {
  if (!isBeauty(product)) return null;
  const compatible = getSpec(product, 'Compatible with');
  if (!compatible) return null;
  const notCompatible = getSpec(product, 'Not compatible with');
  return `Compatible with ${compatible}${notCompatible ? ` — not compatible with ${notCompatible}` : ''}.${
    product.category === 'Device Attachments' ? ' Attachment only; the device is sold separately.' : ''
  }`;
}

/** Short trust label shown next to the category on cards. */
export function getProductTypeLabel(product: Product): string {
  return isHeatPump(product) ? 'Supply Only' : `Genuine ${product.brand}`;
}
