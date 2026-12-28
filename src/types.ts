export type Era = 'Home Appliances & Smart Home';

/** Product sub-category. Each one belongs to a top-level category group (see CATEGORY_GROUPS in productUtils.ts). */
export type ProductCategory =
  | 'Fridges & Freezers'
  | 'Kitchen Machines'
  | 'Smart Home & Audio'
  | 'Vacuum Cleaners'
  | 'Robot Vacuums'
  | 'Microwaves'
  | 'Air Fryers'
  | 'Air Treatment'
  | 'Laundry & Ironing'
  | 'Coffee Machines'
  | 'Built-in Appliances'
  | 'Computer Accessories'
  | 'Lighting';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  hex: string;
  sku: string;
  gtin?: string;
  imageUrl: string;
  gallery: string[];
  feedGallery: string[];
}

export interface Product {
  id: string;
  sku: string;
  code: number;
  name: string;
  setName: string;
  /** Short spec pill shown on cards and in the bag */
  specPill: string;
  era: Era;
  category: ProductCategory;
  googleCategory: string;
  brand: string;
  mpn: string;
  /** Manufacturer barcode (GTIN/UPC/EAN), when known. */
  gtin?: string;
  /** Selling price in NZD (regular price minus DISCOUNT_PERCENT). Used for cart, checkout, JSON-LD and the GMC feed. */
  priceNzd: number;
  /** Regular (pre-discount) price in NZD — shown struck-through on the website only. */
  compareAtNzd: number;
  capacityKw: number;
  badge: string;
  shortSpec: string;
  description: string;
  contents: string[];
  specs: ProductSpec[];
  condition: string;
  stock: number;
  demandScore: number;
  imageUrl: string;
  gallery: string[];
  feedGallery: string[];
  color?: string;
  variants?: ProductVariant[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  variantId?: string;
  variantName?: string;
  variantSku?: string;
  variantImageUrl?: string;
}

export interface OrderSummary {
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  region: string;
  courierMethod: string;
  paymentMethod: string;
  items: CartItem[];
  subtotalNzd: number;
  shippingNzd: number;
  totalNzd: number;
  placedAt: string;
  estimatedDelivery?: string;
}
