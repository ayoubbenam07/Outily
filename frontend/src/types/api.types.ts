export type Role = "ADMIN" | "CONFIRMATEUR";

export type ProductStatus = "ACTIVE" | "DRAFT" | "OUT_OF_STOCK" | "ARCHIVED";

export type DeliveryType = "STOP_DESK" | "HOME";

export type OrderStatus =
  | "NEW"
  | "ATTEMPT_1"
  | "ATTEMPT_2"
  | "ATTEMPT_3"
  | "CALLBACK_SCHEDULED"
  | "CONFIRMED"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "AT_DESK"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "RETURN_IN_PROGRESS"
  | "RETURNED"
  | "CANCELLED";

export type CancelReason =
  | "NO_ANSWER"
  | "TOO_EXPENSIVE"
  | "FAKE_NUMBER"
  | "CHANGED_MIND"
  | "OUT_OF_ZONE"
  | "DUPLICATE"
  | "OTHER";

export type ReturnResolution = "PENDING" | "RESTOCKED" | "DAMAGED_LOSS";

export type AdPlatform = "META" | "TIKTOK" | "OTHER";

export type ForeignCurrency = "USD" | "EUR" | "DZD";

export type PayoutStatus = "PENDING" | "PARTIAL" | "RECONCILED";

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive?: boolean;
  createdAt?: string;
}

export interface ProductImage {
  url: string;
  alt?: string;
  isDarkDemo?: boolean;
  order: number;
}

export interface ProductSpec {
  icon?: string;
  label: string;
  value: string;
  type?: "spec" | "color";
  hex?: string;
}

export interface ProductFaq {
  qFr: string;
  aFr: string;
  qAr?: string;
  aAr?: string;
}

export interface ProductBundle {
  id: string;
  productId: string;
  labelFr: string;
  labelAr?: string | null;
  quantity: number;
  priceDzd: number;
  freeStopDesk: boolean;
  freeHome: boolean;
  isPopular: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  titleFr: string;
  titleAr?: string | null;
  category: string;
  useCases: string[];
  descriptionFr?: string | null;
  descriptionAr?: string | null;
  priceDzd: number;
  compareAtDzd?: number | null;
  costDzd?: number;
  packagingCostDzd?: number;
  stock: number;
  lowStockThreshold: number;
  status: ProductStatus;
  adFocusMode: boolean;
  imagesJson?: ProductImage[];
  primaryImage?: ProductImage | null;
  inStock?: boolean;
  specsJson?: ProductSpec[] | null;
  boxContentsJson?: string[] | null;
  faqJson?: ProductFaq[] | null;
  rating: number;
  reviewCount: number;
  bundles?: ProductBundle[];
  createdAt: string;
  updatedAt: string;
}

export interface WilayaRate {
  code: number;
  nameFr: string;
  nameAr: string;
  homePriceDzd: number;
  stopDeskPriceDzd: number;
  returnFeeDzd: number;
  deliveryDays: string;
  isActive: boolean;
  communesJson?: string[] | null;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  phone: string;
  fullName: string;
  lastWilayaCode?: number | null;
  totalOrders: number;
  deliveredOrders: number;
  returnedOrders: number;
  totalSpentDzd: number;
  isBlacklisted: boolean;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  orders?: Order[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  bundleId?: string | null;
  productTitle: string;
  quantity: number;
  unitPriceDzd: number;
  unitCostDzd?: number;
  packagingCostDzd?: number;
  product?: Partial<Product>;
  bundle?: Partial<ProductBundle> | null;
}

export interface OrderLog {
  id: string;
  orderId: string;
  userId?: string | null;
  action: string;
  note?: string | null;
  createdAt: string;
  user?: { id: string; name: string; role: Role } | null;
}

export interface Order {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  wilayaCode: number;
  commune: string;
  address?: string | null;
  deliveryType: DeliveryType;
  subtotalDzd: number;
  shippingDzd: number;
  discountDzd: number;
  totalDzd: number;
  returnFeeDzd: number;
  status: OrderStatus;
  assignedToUserId?: string | null;
  callAttempts: number;
  callbackAt?: string | null;
  cancelReason?: CancelReason | null;
  internalNotes?: string | null;
  isDuplicate24h: boolean;
  isSuspectBlacklist: boolean;
  carrierName?: string | null;
  trackingCode?: string | null;
  carrierStatus?: string | null;
  returnResolution: ReturnResolution;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  createdAt: string;
  updatedAt: string;
  wilaya?: WilayaRate;
  customer?: Customer;
  assignedTo?: { id: string; name: string } | null;
  items?: OrderItem[];
  logs?: OrderLog[];
  whatsappUrl?: string;
}

export interface AdSpendLog {
  id: string;
  date: string;
  platform: AdPlatform;
  productId?: string | null;
  campaignName?: string | null;
  amountForeign: number;
  currency: ForeignCurrency;
  exchangeRate: number;
  amountDzd: number;
  notes?: string | null;
  product?: { id: string; titleFr: string } | null;
  createdAt: string;
}

export interface CarrierPayout {
  id: string;
  carrierName: string;
  periodStart: string;
  periodEnd: string;
  expectedDzd: number;
  receivedDzd: number;
  status: PayoutStatus;
  reference?: string | null;
  paidAt?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface FixedExpense {
  id: string;
  date: string;
  category: string;
  description: string;
  amountDzd: number;
  createdAt: string;
}

export interface StoreSettingsMap {
  [key: string]: string;
}
