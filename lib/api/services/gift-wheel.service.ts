import { get, post } from '../client';

export interface GiftWheelPrize {
  id: number;
  label: string;
  label_ar: string;
  label_en: string;
  color: string | null;
}

export interface GiftWheelSpinResult {
  already_spun: boolean;
  won: boolean;
  /** Where the prize sits in the list returned by getPrizes, or null if it is no longer shown. */
  slice_index: number | null;
  prize: { id: number | null; label: string; type: 'percent' | 'fixed' | 'none'; value: number | null };
  code: string | null;
  /** Why a won code is missing: it was already used, or it ran out. */
  code_status?: 'active' | 'used' | 'expired' | null;
  expires_at: string | null;
  spun_at: string;
  next_spin_at: string;
}

export const giftWheelService = {
  /** Active slices in drawing order; `enabled` is false when the admin switched the wheel off. */
  async getPrizes(): Promise<{ prizes: GiftWheelPrize[]; enabled: boolean }> {
    const response = (await get<GiftWheelPrize[]>('/gift-wheel/prizes')) as unknown as {
      data?: GiftWheelPrize[];
      meta?: { enabled?: boolean };
    };
    return { prizes: response.data ?? [], enabled: response.meta?.enabled !== false };
  },

  /** Spins once. Guests must send an email; signed-in customers are recognised by their token. */
  async spin(email?: string): Promise<{ result: GiftWheelSpinResult; message: string }> {
    const response = await post<GiftWheelSpinResult, { email?: string }>(
      '/gift-wheel/spin',
      email ? { email } : {},
    );
    return { result: response.data, message: response.message };
  },
};
