export type CategoryId = 'all' | 'badminton' | 'cricket' | 'football';

export type SubCategoryId =
  | 'all'
  | 'rackets'
  | 'shuttlecocks'
  | 'nets-grips'
  | 'cricket-bats'
  | 'cricket-balls'
  | 'cricket-accessories'
  | 'footballs'
  | 'football-accessories'
  | 'combos';

export type PriceRangeId = 'all' | 'under-1000' | '1000-3000' | 'above-3000';

export type VisualType =
  | { kind: 'photo'; src: string; alt: string }
  | {
      kind: 'studio-svg';
      variant:
        | 'racket-carbon-speed'
        | 'racket-aluminum-pair'
        | 'shuttle-duck-nylon'
        | 'net-overgrip'
        | 'bat-kashmir-willow'
        | 'bat-junior-kids'
        | 'balls-tape-tennis'
        | 'balls-leather-cork'
        | 'cricket-helmet'
        | 'football-stitched'
        | 'turf-boots-shinguards'
        | 'air-pump'
        | 'combo-badminton'
        | 'combo-cricket'
        | 'combo-football';
      alt: string;
    };

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  localContext: string;
  category: Exclude<CategoryId, 'all'>;
  subCategory: Exclude<SubCategoryId, 'all'>;
  subCategoryLabel: string;
  brandStyle: string;
  material: string;
  level: string;
  priceBdt: number;
  compareAtBdt?: number;
  inStock: boolean;
  stockCount: number;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isCombo?: boolean;
  shortSpec: string;
  description: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  visual: VisualType;
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  name: string;
  categoryLabel: string;
  unitPriceBdt: number;
  quantity: number;
  visual: VisualType;
}

export type DeliveryZone = 'dhaka' | 'outside' | 'pickup';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad';

export type OrderStatus = 'পেন্ডিং' | 'কনফার্মড' | 'শিপড' | 'ডেলিভার্ড';

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  items: CartItem[];
  subtotalBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  status: OrderStatus;
}

export interface StoreSettings {
  storeNameBn: string;
  storeNameEn: string;
  proprietorName: string;
  address: string;
  phoneDisplay: string;
  whatsappDigits: string;
}

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}

export interface AdminMemberRecord {
  uid: string;
  email: string;
  displayName: string;
  addedByEmail: string;
}
