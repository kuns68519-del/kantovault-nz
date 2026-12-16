export type Era = 'Building Blocks' | 'Plush Teddy Bears';

export type ProductCategory =
  | 'Classic Bricks'
  | 'Educational Blocks'
  | 'Large Blocks'
  | 'Bulk Brick Pack'
  | 'Giant Plush'
  | 'Gift Edition Plush';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  hex: string;
  sku: string;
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
  specPill: string;
  age: string;
  era: Era;
  category: ProductCategory;
  googleCategory: string;
  priceNzd: number;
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
