import { env } from '@/config';
import type { SiteSettings } from '@/lib/api/services/settings.service';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  facebook: 'https://facebook.com/SafsafahSknCare/',
  instagram: 'https://www.instagram.com/safsafah_2025',
  tiktok: null,
  whatsapp: '201061016045',
  email: 'safsafah035@gmail.com',
  mobile: '201061016045',
  codAvailable: true,
  deliveryWindowAr: '3-7 أيام',
  deliveryWindowEn: '3-7 days',
  returnWindowDays: 14,
  giftWheelEnabled: true,
};

/**
 * Fetches site settings on the server with ISR caching (1h) and falls back
 * to verified defaults so SSR footer links and Organization schema stay populated.
 */
export async function getSettingsServer(): Promise<SiteSettings> {
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/settings`, {
      next: { revalidate: 3600, tags: ['settings'] },
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
    });
    if (!response.ok) return DEFAULT_SITE_SETTINGS;

    const json = await response.json();
    const data = json?.data ?? json;
    if (!data || typeof data !== 'object') return DEFAULT_SITE_SETTINGS;

    const rawCod = data.codAvailable ?? data.cod_available ?? data.cod;
    const rawDeliveryAr =
      data.deliveryWindowAr ?? data.delivery_window_ar ?? data.deliveryWindow ?? data.delivery_window;
    const rawDeliveryEn =
      data.deliveryWindowEn ?? data.delivery_window_en ?? data.deliveryWindow ?? data.delivery_window;
    const rawReturnDays =
      data.returnWindowDays ?? data.return_window_days ?? data.returnWindow ?? data.return_window;
    const parsedReturnDays =
      typeof rawReturnDays === 'number' && Number.isFinite(rawReturnDays) && rawReturnDays > 0
        ? rawReturnDays
        : typeof rawReturnDays === 'string' && /^\d+$/.test(rawReturnDays.trim())
          ? Number(rawReturnDays.trim())
          : DEFAULT_SITE_SETTINGS.returnWindowDays;

    return {
      facebook: data.facebook ?? null,
      instagram: data.instagram ?? null,
      tiktok: data.tiktok ?? null,
      whatsapp: data.whatsapp ?? null,
      email: data.email ?? null,
      mobile: data.mobile ?? null,
      codAvailable:
        typeof rawCod === 'boolean' ? rawCod : DEFAULT_SITE_SETTINGS.codAvailable,
      deliveryWindowAr:
        typeof rawDeliveryAr === 'string' && rawDeliveryAr.trim()
          ? rawDeliveryAr.trim()
          : DEFAULT_SITE_SETTINGS.deliveryWindowAr,
      deliveryWindowEn:
        typeof rawDeliveryEn === 'string' && rawDeliveryEn.trim()
          ? rawDeliveryEn.trim()
          : DEFAULT_SITE_SETTINGS.deliveryWindowEn,
      returnWindowDays: parsedReturnDays,
      giftWheelEnabled: data.gift_wheel_enabled !== false && data.giftWheelEnabled !== false,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
