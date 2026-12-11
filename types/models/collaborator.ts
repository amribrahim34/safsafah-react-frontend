export type CollaboratorStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'REJECTED';

/** PENDING: order not delivered yet · APPROVED: delivered, waiting to be paid · PAID · CANCELLED */
export type CommissionStatus = 'PENDING' | 'APPROVED' | 'PAID' | 'CANCELLED';

export interface CollaboratorPromoCode {
  id: number;
  code: string;
  discount: number | null;
  isPercent: boolean;
  active: boolean;
  expiryDate: string | null;
  timesUsed: number;
}

export interface Collaborator {
  id: number;
  status: CollaboratorStatus;
  commissionRate: number;
  requestedCode: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  youtubeUrl: string | null;
  payoutMethod: string | null;
  payoutDetails: string | null;
  approvedAt: string | null;
  createdAt: string;
  promoCodes: CollaboratorPromoCode[];
}

export interface CollaboratorStats {
  /** "YYYY-MM" the month figures are for */
  month: string;
  monthDeliveredOrders: number;
  monthEarned: number;
  /** Delivered orders not paid out yet, all time */
  balanceOwed: number;
  totalPaid: number;
  totalEarned: number;
  /** Orders still on their way: counted, but never added to a balance */
  pendingOrders: number;
}

export interface CollaboratorProfileResponse {
  data: Collaborator | null;
  stats?: CollaboratorStats;
}

export interface CollaboratorCommission {
  id: number;
  orderId: number;
  orderStatus: string | null;
  orderDate: string | null;
  code: string | null;
  commissionBase: number;
  commissionRate: number;
  amount: number;
  status: CommissionStatus;
  deliveredAt: string | null;
  paidAt: string | null;
}

export interface CollaboratorPayout {
  id: number;
  amount: number;
  method: string | null;
  reference: string | null;
  paidAt: string;
  commissionsCount?: number;
}

export interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; total: number; per_page: number };
}

export interface CollaboratorApplication {
  instagram_url?: string;
  tiktok_url?: string;
  facebook_url?: string;
  youtube_url?: string;
  requested_code?: string;
  payout_method?: string;
  payout_details?: string;
}

export type CollaboratorProfileUpdate = Pick<
  CollaboratorApplication,
  'instagram_url' | 'tiktok_url' | 'facebook_url' | 'youtube_url' | 'payout_method' | 'payout_details'
>;

export interface CommissionQuery {
  month?: string;
  status?: CommissionStatus;
  delivered?: boolean;
  page?: number;
  size?: number;
}
