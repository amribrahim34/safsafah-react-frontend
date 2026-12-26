import BoxContents from './BoxContents';
import type { OrderBoxLine } from '@/types/api/box.types';

export interface OrderLineWithBox {
  id?: string | number;
  orderBoxId?: number | null;
  quantity: number;
  total?: number | string;
  productNameAr?: string;
  productNameEn?: string;
  productName?: string;
  product?: { nameAr?: string; nameEn?: string; image?: string | null } | null;
  productImage?: string | null;
}

/** The boxes of a placed order, each with the order lines that belong to it. */
export default function OrderBoxes({ lang, boxes, items }: { lang: 'ar' | 'en'; boxes: OrderBoxLine[] | undefined; items: OrderLineWithBox[] | undefined }) {
  if (!boxes?.length) return null;
  const ar = lang === 'ar';

  return (
    <div className="space-y-3">
      {boxes.map((box) => {
        const lines = (items ?? []).filter((item) => item.orderBoxId === box.id);
        return (
        <BoxContents
          key={box.id}
          lang={lang}
          name={ar ? box.nameAr : box.nameEn}
          price={lines.length ? lines.reduce((sum, item) => sum + Number(item.total ?? 0), Number(box.packagingPrice)) : null}
          card={box}
          products={lines
            .map((item, i) => ({
              key: item.id ?? i,
              quantity: item.quantity,
              name: (ar ? item.product?.nameAr ?? item.productNameAr : item.product?.nameEn ?? item.productNameEn) ?? item.productName ?? '',
              image: item.product?.image ?? item.productImage,
            }))}
        />
        );
      })}
    </div>
  );
}
