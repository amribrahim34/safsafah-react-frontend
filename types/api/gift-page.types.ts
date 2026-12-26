/** Gift-choosing pages as GET /gift-pages sends them. Prices and availability are the box page's own. */

export interface GiftPageLink {
  slug: string;
  navLabel: string;
  sortOrder: number;
  updatedAt?: string;
}

export interface GiftPicture {
  url: string;
  width: number;
  height: number;
}

export interface GiftStep {
  label: string;
  url?: string | null;
  width?: number;
  height?: number;
}

export interface GiftCard {
  id: number;
  slug: string;
  name: string;
  line: string;
  price: number;
  available: boolean;
  cardColor: string | null;
  featured: boolean;
  steps: GiftStep[];
}

export interface GiftGroup {
  key: string;
  title: string;
  subtitle: string;
  boxes: GiftCard[];
}

export interface GiftPage {
  slug: string;
  buyerGender: 'male' | 'female';
  recipient: string;
  navLabel: string;
  pageTitle: string;
  metaDescription: string;
  headline: string;
  intro: string;
  background: string;
  heroImages: GiftPicture[];
  featuredLabel: string | null;
  featuredSlug: string | null;
  cardHeading: string;
  cardTo: string;
  cardFrom: string;
  cardMessage: string;
  closingHeading: string;
  whatsappMessage: string;
  wrappedImage: GiftPicture | null;
  groups: GiftGroup[];
}
