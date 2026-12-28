import { Product, ProductCategory } from './types';

/** Top-level home appliance categories. Each one groups existing product categories and has its own landing page. */
export type CategoryGroup =
  | 'Fridges & Freezers'
  | 'Kitchen Appliances'
  | 'Vacuums & Floor Care'
  | 'Smart Home & Security'
  | 'Laundry & Air Care';

export interface CategoryGroupInfo {
  name: CategoryGroup;
  /** Short label for the header navigation. */
  navLabel: string;
  /** Sub-categories (existing ProductCategory values), in display order. */
  categories: ProductCategory[];
}

export const CATEGORY_GROUPS: CategoryGroupInfo[] = [
  { name: 'Fridges & Freezers', navLabel: 'Fridges', categories: ['Fridges & Freezers'] },
  {
    name: 'Kitchen Appliances',
    navLabel: 'Kitchen',
    categories: ['Kitchen Machines', 'Microwaves', 'Air Fryers', 'Coffee Machines', 'Built-in Appliances'],
  },
  { name: 'Vacuums & Floor Care', navLabel: 'Vacuums', categories: ['Vacuum Cleaners', 'Robot Vacuums'] },
  {
    name: 'Smart Home & Security',
    navLabel: 'Smart Home',
    categories: ['Smart Home & Audio', 'Computer Accessories', 'Lighting'],
  },
  { name: 'Laundry & Air Care', navLabel: 'Laundry & Air', categories: ['Laundry & Ironing', 'Air Treatment'] },
];

/** Every product category belongs to exactly one group (checked at compile time by the Record type). */
const GROUP_OF_CATEGORY: Record<ProductCategory, CategoryGroup> = {
  'Fridges & Freezers': 'Fridges & Freezers',
  'Kitchen Machines': 'Kitchen Appliances',
  Microwaves: 'Kitchen Appliances',
  'Air Fryers': 'Kitchen Appliances',
  'Coffee Machines': 'Kitchen Appliances',
  'Built-in Appliances': 'Kitchen Appliances',
  'Vacuum Cleaners': 'Vacuums & Floor Care',
  'Robot Vacuums': 'Vacuums & Floor Care',
  'Smart Home & Audio': 'Smart Home & Security',
  'Computer Accessories': 'Smart Home & Security',
  Lighting: 'Smart Home & Security',
  'Laundry & Ironing': 'Laundry & Air Care',
  'Air Treatment': 'Laundry & Air Care',
};

/** Catalogue filter: one category group or all products. */
export type GroupFilter = CategoryGroup | 'All';

export function groupForCategory(category: ProductCategory): CategoryGroup {
  return GROUP_OF_CATEGORY[category];
}

export function groupForProduct(product: Product): CategoryGroup {
  return GROUP_OF_CATEGORY[product.category];
}

export function getGroupInfo(group: CategoryGroup): CategoryGroupInfo {
  return CATEGORY_GROUPS.find((g) => g.name === group) ?? CATEGORY_GROUPS[0];
}

export function matchesGroupFilter(product: Product, filter: GroupFilter): boolean {
  return filter === 'All' || groupForProduct(product) === filter;
}

export function groupFilterLabel(filter: GroupFilter): string {
  return filter === 'All' ? 'All Products' : filter;
}

/** Sub-categories of one group (or of every group for 'All'), in display order. */
export function categoriesForGroup(filter: GroupFilter): ProductCategory[] {
  return filter === 'All' ? CATEGORY_GROUPS.flatMap((g) => g.categories) : getGroupInfo(filter).categories;
}
