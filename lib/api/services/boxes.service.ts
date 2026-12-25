/** Gift boxes from the browser: the public list and the signed-in cart. */
import { get, post, put, del } from '../client';
import type { CartResponse } from '@/types';
import type { BoxCard, BoxMeta, GiftBox } from '@/types/api/box.types';

export const boxesService = {
  async list(): Promise<GiftBox[]> {
    const response = await get<GiftBox[]>('/boxes');
    return Array.isArray(response.data) ? response.data : [];
  },

  async getBox(slug: string): Promise<GiftBox> {
    const response = await get<GiftBox>(`/boxes/${encodeURIComponent(slug)}`);
    return response.data;
  },

  /** The box count and delivery settings, for pages that only run in the browser. */
  async getMeta(): Promise<BoxMeta> {
    const response = (await get<GiftBox[]>('/boxes')) as unknown as { meta?: Partial<BoxMeta> };
    return { minLeadDays: response.meta?.minLeadDays ?? 10, prepayDetails: response.meta?.prepayDetails ?? null };
  },

  async addToCart(boxId: number, card: BoxCard): Promise<CartResponse> {
    const response = await post<CartResponse, BoxCard & { boxId: number }>('/cart/boxes', { boxId, ...card });
    return response.data;
  },

  async updateInCart(id: number, card: Partial<BoxCard>): Promise<CartResponse> {
    const response = await put<CartResponse, Partial<BoxCard>>(`/cart/boxes/${id}`, card);
    return response.data;
  },

  async removeFromCart(id: number): Promise<CartResponse> {
    const response = await del<CartResponse>(`/cart/boxes/${id}`);
    return response.data;
  },
};
