export type CategoryId =
  | 'all'
  | 'laptop'
  | 'desktop'
  | 'monitor'
  | 'tablet'
  | 'components'
  | 'networking'
  | 'accessories';

export type DataGovernanceStatus =
  | 'Imported'
  | 'Needs Verification'
  | 'Verified'
  | 'Approved'
  | 'Published'
  | 'Archived';

export type AppView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'compare'
  | 'checkout'
  | 'account'
  | 'b2b'
  | 'admin';

export type AdminTab =
  | 'overview'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'quotations'
  | 'pagebuilder'
  | 'marketplace'
  | 'pos'
  | 'ai';

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  priceIdr: number;
  originalPriceIdr?: number;
  b2bUnitPriceIdr: number;
  physicalStock: number;
  reservedStock: number;
  specOverrides?: Record<string, string>;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  slug: string;
  brand: string;
  family: string;
  category: Exclude<CategoryId, 'all'>;
  subcategory: string;
  name: string;
  modelCode: string;
  shortSpecs: string;
  description: string;
  image: string;
  gallery: string[];
  badge?: string;
  weightKg: number;
  rating: number;
  reviewCount: number;
  isBestSeller?: boolean;
  isFeaturedDeal?: boolean;
  availability: 'Ready Stock' | 'Pre-Order';
  dataStatus: DataGovernanceStatus;
  sourceDoc: string;
  sourcePage: string;
  variants: ProductVariant[];
  specs: Record<string, string>;
  reviews: ProductReview[];
  faqs: ProductFaq[];
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Menunggu Verifikasi Admin'
  | 'Diproses'
  | 'Dikirim'
  | 'Selesai'
  | 'Dibatalkan';

export type PaymentMethodType = 'qris' | 'va_bca' | 'ewallet' | 'manual_transfer';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  channel: 'Web Storefront' | 'POS Toko' | 'B2B PO' | 'Tokopedia' | 'Shopee';
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  postalCode: string;
  courier: string;
  shippingCostIdr: number;
  paymentMethod: PaymentMethodType;
  paymentStatus: 'Unpaid' | 'Pending Verification' | 'Verified' | 'Rejected';
  paymentProofRef?: string;
  orderStatus: OrderStatus;
  voucherCode?: string;
  discountIdr: number;
  subtotalIdr: number;
  totalIdr: number;
  trackingNumber?: string;
  items: Array<{
    productId: string;
    variantId: string;
    name: string;
    sku: string;
    variantLabel: string;
    unitPriceIdr: number;
    quantity: number;
  }>;
  timeline: Array<{
    label: string;
    timestamp: string;
    done: boolean;
  }>;
}

export type QuotationStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Negotiation'
  | 'Sent'
  | 'Accepted'
  | 'Rejected';

export interface QuotationItem {
  productId: string;
  variantId: string;
  name: string;
  sku: string;
  quantity: number;
  retailUnitPriceIdr: number;
  proposedUnitPriceIdr: number;
}

export interface B2BQuotation {
  id: string;
  quoteNumber: string;
  companyName: string;
  picName: string;
  picEmail: string;
  picPhone: string;
  deliveryCity: string;
  targetBudgetIdr?: number;
  notes: string;
  status: QuotationStatus;
  createdAt: string;
  validUntil: string;
  poNumber?: string;
  items: QuotationItem[];
  revisionNote?: string;
}

export interface CompanyProfile {
  companyName: string;
  industry: string;
  npwp: string;
  picName: string;
  email: string;
  phone: string;
  city: string;
  creditTerms: string;
  verified: boolean;
}

export interface PageBuilderBlock {
  id: string;
  type: 'hero' | 'categories' | 'featured' | 'deals' | 'b2b_banner' | 'buying_guide';
  title: string;
  subtitle: string;
  ctaLabel?: string;
  visible: boolean;
  accentLabel?: string;
}

export interface MarketplaceChannel {
  id: string;
  name: 'Shopee' | 'Tokopedia' | 'TikTok Shop';
  storeName: string;
  apiStatus: 'Connected' | 'Token Expiring' | 'Disconnected';
  mappedSkus: number;
  unmappedSkus: number;
  lastSyncAt: string;
  pendingOrders: number;
  syncError?: string;
  monthlyRevenueIdr: number;
}

export interface LoyaltyTransaction {
  id: string;
  date: string;
  description: string;
  points: number;
}

export interface StockMovement {
  id: string;
  timestamp: string;
  sku: string;
  productName: string;
  channel: string;
  delta: number;
  reason: string;
}

export interface StoreState {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  compareIds: string[];
  orders: OrderRecord[];
  quotations: B2BQuotation[];
  companyProfile: CompanyProfile;
  pageBlocks: PageBuilderBlock[];
  marketplaceChannels: MarketplaceChannel[];
  loyaltyPoints: number;
  loyaltyHistory: LoyaltyTransaction[];
  stockMovements: StockMovement[];
  savedAddresses: Array<{
    id: string;
    label: string;
    recipient: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    isDefault: boolean;
  }>;
  posShiftCashIdr: number;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortDesc: string;
  filterKeys: string[];
  compareKeys: string[];
}

export interface ShippingQuote {
  id: string;
  courier: string;
  service: string;
  eta: string;
  costIdr: number;
}

export interface CatalogFilters {
  category: CategoryId;
  search: string;
  brands: string[];
  families: string[];
  availability: 'all' | 'Ready Stock' | 'Pre-Order';
  maxPriceIdr: number;
  specFilters: Record<string, string[]>;
  sortBy: 'popular' | 'price_asc' | 'price_desc' | 'rating';
}
