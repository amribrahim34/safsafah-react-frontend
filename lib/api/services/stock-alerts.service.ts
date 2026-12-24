import { post } from '../client';
import type { StockAlertInput } from '@/lib/stock-alert';

/** Asks to be told when an unavailable product is back. Works signed in or not. */
export async function requestStockAlert(productId: string | number, body: StockAlertInput): Promise<void> {
  await post(`/products/${productId}/stock-alert`, body);
}
