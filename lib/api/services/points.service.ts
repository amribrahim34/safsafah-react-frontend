import { get } from '../client';

export interface PointsTransaction {
  id: number;
  /** Positive when points came in, negative when they went out. */
  points: number;
  type: 'PURCHASE' | 'PURCHASE_REVERSAL' | 'REDEMPTION' | 'REDEMPTION_REFUND' | string;
  orderId: number | null;
  description: string | null;
  createdAt: string | null;
}

export interface PointsSummary {
  balance: number;
  /** What the balance is worth in EGP at checkout. */
  balanceValue: number;
  /** EGP one point is worth; 0 means points cannot be spent right now. */
  pointValue: number;
  /** Points earned per EGP paid for products. */
  pointsPerEgp: number;
  minPointsToRedeem: number;
  cart: {
    eligibleAmount: number;
    maxRedeemablePoints: number;
    maxDiscount: number;
    canRedeem: boolean;
    /** Set when another discount in the cart rules points out. */
    blockedBy?: 'promo_code' | 'discounted_product' | null;
  };
  transactions: PointsTransaction[];
}

export const pointsService = {
  /** The signed-in customer's points (GET /points). */
  async getSummary(): Promise<PointsSummary> {
    const response = (await get<PointsSummary>('/points')) as unknown as { data: PointsSummary };
    return response.data;
  },
};
