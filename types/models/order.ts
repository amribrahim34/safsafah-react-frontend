// Order and payment related types based on actual usage
import { LocalizedText, Address } from './common';
import { AppliedPromoCode } from './cart';
import type { ApiUserProfile } from './user';

export type OrderStatus = 'Placed' | 'Confirmed' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Returned' | 'Canceled' | 'Refunded';

export type PaymentMethod = 'card' | 'wallet' | 'cod' | 'bank_transfer' | 'installments';

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'cancelled';

export interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  cost: number;
  estimatedDays: number;
  isFree: boolean;
  minOrderAmount: number;
  isActive: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  img: string;
  name: LocalizedText;
  brand: string;
  sku?: string;
  rating?: number;
  review?: string;
}

/** A booked parcel as GET /orders/{id}/tracking returns it. */
export interface OrderTracking {
  provider: string;
  status: 'CREATED' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'RETURNED';
  trackingNumber: string;
  trackingUrl: string | null;
  /** Newest first, in the carrier's own words. */
  events: Array<{ description: string; location: string; at: string | null }>;
  updatedAt: string | null;
}

export interface OrderPayment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: string;
  transactionId?: string;
  gateway?: string;
  gatewayTransactionId?: string;
  processedAt?: string;
  failureReason?: string;
  metadata?: Record<string, unknown>;
}

export interface OrderRefund {
  id: string;
  orderId: string;
  amount: number;
  reason: string;
  status: string;
  processedAt: string;
  method: string;
  transactionId?: string;
}

export interface Order {
  id: string;
  userId: string;
  orderNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  currency: string;
  shippingAddress: Address;
  billingAddress?: Address;
  shippingMethod?: ShippingMethod;
  payment?: OrderPayment;
  tracking?: OrderTracking;
  refunds?: OrderRefund[];
  promoCode?: AppliedPromoCode;
  notes?: string;
  date: string;
  eta?: string;
  returnInfo?: {
    state: string;
    reason?: string;
    date?: string;
  };
  stages: string[];
  imgKey?: string;
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
}

export interface CreateOrderRequest {
  userId: string;
  cartItemIds: string[];
  shippingAddress: Address;
  billingAddress?: Address;
  shippingMethodId: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  notes?: string;
}

// Actual API request format for creating orders
export interface CreateOrderApiRequest {
  customerName: string;
  customerAddress?: string;
  customerMobile: string;
  latitude?: string;
  longitude?: string;
  deliveryNotes?: string;
  paymentType: 'CASH_ON_DELIVERY' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'WALLET' | 'BANK_TRANSFER' | 'ONLINE';
  addressId?: number; // Send this when using a saved address
  /** Spend as many loyalty points as the order allows. */
  usePoints?: boolean;
  /** Or spend exactly this many points. */
  pointsToRedeem?: number;
}

export interface GuestOrderRequest {
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  latitude?: number;
  longitude?: number;
  deliveryNotes?: string;
  paymentType: 'CASH_ON_DELIVERY' | 'ONLINE';
  items: Array<{ product_id: number; quantity: number }>;
  promoCode?: string;
}

/** What a guest would pay with a promo code, as the server would charge it. */
export interface GuestQuote {
  code: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

export interface GuestOrderResponse {
  /** Null when the mobile already had an account: a guest order never signs anyone into it. */
  user: ApiUserProfile | null;
  order: Order;
  token: string | null;
}

export interface UpdateOrderRequest {
  orderId: string;
  status?: OrderStatus;
  notes?: string;
  cancellationReason?: string;
}

export interface OrderFilters {
  userId?: string;
  status?: OrderStatus[];
  dateFrom?: string;
  dateTo?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  [key: string]: unknown; // Index signature for compatibility with Record<string, unknown>
}

export interface OrderSearchResult {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrderStatistics {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  statusBreakdown: Record<string, number>;
  monthlyRevenue: Record<string, number>;
  topProducts: Array<{ productId: string; count: number; revenue: number }>;
}

/**
 * Paginated order item from API
 */
export interface PaginatedOrderItem {
  id: number;
  userId: number;
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  /** Loyalty points spent on the order, and the EGP they took off the total. */
  pointsRedeemed?: number;
  pointsDiscount?: number;
  status: string;
  /** A courier has this order, so GET /orders/{id}/tracking has something to show. */
  hasTracking?: boolean;
  createdAt: string;
  updatedAt: string;
  address: {
    id: number;
    user_id: number;
    name: string | null;
    latitude: number;
    longitude: number;
    details: string;
    notes: string | null;
    created_at: string;
    updated_at: string;
  };
  items: Array<{
    id: number;
    orderId: number;
    quantity: number;
    unitPrice: number;
    total: number;
    product: {
      id: number;
      nameAr: string;
      nameEn: string;
      descriptionAr: string;
      descriptionEn: string;
      categoryId: number;
      brandId: number;
      price: number;
      sku: string;
      createdAt: string;
      updatedAt: string;
      image: string;
    };
    createdAt: string;
    updatedAt: string;
  }>;
}

/**
 * Paginated orders response (Laravel paginator format)
 */
export interface PaginatedOrdersResponse {
  data: PaginatedOrderItem[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number | null;
    last_page: number;
    path: string;
    per_page: number;
    to: number | null;
    total: number;
  };
  /** Orders per API status (e.g. PENDING, SHIPPED, COMPLETED, CANCELED), regardless of the status filter. */
  status_counts?: Record<string, number>;
}
