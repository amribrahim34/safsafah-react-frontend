/**
 * API Services Index
 *
 * Central export point for all API services.
 * Import services from here for cleaner imports throughout the app.
 *
 * @example
 * import { authService, productsService } from '@/lib/api/services';
 */

export { authService } from './auth.service';
export { productsService } from './products.service';
export { ordersService } from './orders.service';
export { usersService } from './users.service';
export { cartService } from './cart.service';
export { wishlistService } from './wishlist.service';
export { beautyProfileService } from './beauty-profile.service';
export { homeService } from './home.service';
export { settingsService } from './settings.service';
export { collaboratorService } from './collaborator.service';
export { giftWheelService } from './gift-wheel.service';
export { pointsService } from './points.service';
export { routinesService } from './routines.service';
export type { PointsSummary, PointsTransaction } from './points.service';
export type { GiftWheelPrize, GiftWheelSpinResult } from './gift-wheel.service';
export type { SiteSettings } from './settings.service';
