/** Gift boxes as GET /boxes sends them. Prices are the server's; the site only adds them up for display. */

type Named = { id: number; nameAr: string; nameEn: string };

export interface BoxProductRef {
  id: number;
  sku?: string | null;
  nameAr: string;
  nameEn: string;
  slugAr: string | null;
  slugEn: string | null;
  price: number;
  finalPrice: number;
  image: string | null;
  isAvailable: boolean;
}

export interface GiftBox {
  id: number;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  brand: (Named & { logo?: string | null }) | null;
  skinType: Named | null;
  image: string | null;
  productsTotal: number;
  packagingPrice: number;
  price: number;
  available: boolean;
  updatedAt?: string;
  items: { quantity: number; product: BoxProductRef }[];
}

export interface BoxMeta {
  /** Where to send the transfer for an order shipped to the recipient; null hides that choice. */
  prepayDetails: string | null;
}

export interface BoxCard {
  cardFrom: string;
  cardTo: string;
  cardMessage: string;
  /** Y-m-d */
  neededBy: string;
  shipsToRecipient: boolean;
  recipientPhone: string | null;
  /** The gift page that brought the shopper, if any. */
  giftPageSlug?: string | null;
}

/** A box in the signed-in shopper's server cart. */
export interface CartBoxLine extends BoxCard {
  id: number;
  box: GiftBox;
}

/** A box kept in this browser until the shopper has an account. */
export interface GuestBoxLine extends BoxCard {
  key: string;
  boxId: number;
  slug: string;
}

/** A box as it appears on a placed order. */
export interface OrderBoxLine extends BoxCard {
  id: number;
  boxId: number | null;
  nameAr: string;
  nameEn: string;
  packagingPrice: number;
}
