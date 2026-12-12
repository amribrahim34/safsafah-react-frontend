import { get } from '../client';

export interface SiteSettings {
  facebook: string | null;
  instagram: string | null;
  tiktok: string | null;
  whatsapp: string | null;
  email: string | null;
  mobile: string | null;
  codAvailable?: boolean | null;
  deliveryWindowAr?: string | null;
  deliveryWindowEn?: string | null;
  returnWindowDays?: number | null;
  /** False only when an admin switched the gift wheel off. */
  giftWheelEnabled?: boolean;
}

export const settingsService = {
  async getSettings(): Promise<SiteSettings> {
    const response = await get<SiteSettings>('/settings');
    return response.data;
  },
};
