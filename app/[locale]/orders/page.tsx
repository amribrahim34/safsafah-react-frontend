'use client';

import { useRequireLogin } from '@/hooks/useRequireLogin';
import LoginRequired from '@/components/auth/LoginRequired';
import { useLocale as useAuthGateLocale } from '@/lib/locale-navigation';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { BRAND } from '@/content/brand';
import { useDir } from '@/hooks/useDir';
import { useLocale, getLocalizedPath } from '@/lib/locale-navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchPaginatedOrders, cancelOrder } from '@/store/slices/ordersSlice';
import type { PaginatedOrderItem } from '@/store/slices/ordersSlice';
import type { UIOrder, UIOrderStatus, UIStage, TabCounts } from './_components/_types';

import OrdersTabs from './_components/OrdersTabs';
import OrderCard from './_components/OrderCard';
import OrderDetailsModal from '@/components/orders/OrderDetailsModal';
import { getFixedT } from '@/lib/i18n-helpers';

// Statuses the backend uses (OrderStatusEnum), grouped the way the tabs show them.
const TAB_STATUSES: Record<Exclude<keyof TabCounts, 'all'>, string[]> = {
  progress: ['PENDING', 'CONFIRMED', 'PROCESSING', 'ON_HOLD'],
  shipped: ['SHIPPED'],
  delivered: ['COMPLETED'],
  canceled: ['CANCELED', 'REFUNDED', 'FAILED'],
};

const statusParamForTab = (tab: string): string | undefined =>
  tab in TAB_STATUSES ? TAB_STATUSES[tab as keyof typeof TAB_STATUSES].join(',') : undefined;

const mapStatusToUI = (apiStatus: string): UIOrderStatus => {
  const statusMap: Record<string, UIOrderStatus> = {
    PENDING: 'In Progress',
    CONFIRMED: 'In Progress',
    PROCESSING: 'In Progress',
    ON_HOLD: 'In Progress',
    SHIPPED: 'Shipped',
    COMPLETED: 'Delivered',
    CANCELED: 'Canceled',
    FAILED: 'Canceled',
    REFUNDED: 'Returned',
  };
  return statusMap[apiStatus?.toUpperCase()] ?? 'In Progress';
};

const mapApiOrderToUI = (apiOrder: PaginatedOrderItem, lang: string): UIOrder => {
  const t = getFixedT(lang, 'common');
  const status = mapStatusToUI(apiOrder.status);

  let stages: UIStage[] = ['Placed'];
  if (status === 'In Progress') {
    stages = ['Placed', 'Confirmed'];
  } else if (status === 'Shipped') {
    stages = ['Placed', 'Confirmed', 'Shipped'];
  } else if (status === 'Delivered') {
    stages = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];
  } else if (status === 'Canceled') {
    stages = ['Placed', 'Canceled'];
  } else if (status === 'Returned') {
    stages = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];
  }

  return {
    id: `EG-${apiOrder.id}`,
    rawId: apiOrder.id,
    date: new Date(apiOrder.createdAt).toISOString().split('T')[0],
    addrShort: apiOrder.address?.details || (t('ordersPage.addressUnavailable')),
    payment: 'COD',
    stages,
    eta: null,
    subtotal: apiOrder.subtotal,
    shipping: apiOrder.shipping,
    discount: apiOrder.discount,
    total: apiOrder.total,
    items: apiOrder.items.map((item) => ({
      id: item.id,
      name: {
        en: item.product.nameEn,
        ar: item.product.nameAr,
      },
      variant: '',
      qty: item.quantity,
      price: item.unitPrice,
      img: item.product.image,
      reviewed: false,
    })),
    status,
    returnInfo: status === 'Canceled' ? { state: 'Canceled' } : null,
  };
};

function OrdersContent() {
  const lang = useLocale();
  useDir();
  const isRTL = lang === 'ar';
  const dispatch = useAppDispatch();

  const [tab, setTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(0);
  const [detailsId, setDetailsId] = useState<number | null>(null);
  const pageSize = 10;

  const { paginatedOrders, pagination, statusCounts, isLoading } = useAppSelector((state) => state.orders);

  // currentPage is 0-based here; the API's pages start at 1.
  const loadOrders = React.useCallback(
    () => dispatch(fetchPaginatedOrders({ page: currentPage + 1, size: pageSize, status: statusParamForTab(tab) })),
    [dispatch, tab, currentPage],
  );

  const handleCancel = async (rawId: number) => {
    await dispatch(cancelOrder({ orderId: String(rawId) })).unwrap();
    loadOrders();
  };

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const mappedOrders = useMemo(() => {
    return paginatedOrders.map((order) => mapApiOrderToUI(order, lang));
  }, [paginatedOrders, lang]);

  const filter = (o: UIOrder) => {
    if (tab === 'progress') return o.status === 'In Progress';
    if (tab === 'shipped') return o.status === 'Shipped';
    if (tab === 'delivered') return o.status === 'Delivered';
    if (tab === 'canceled') return o.status === 'Returned' || o.status === 'Canceled';
    return true;
  };

  const orders = mappedOrders.filter(filter);
  const detailsOrder = paginatedOrders.find((order) => order.id === detailsId);

  const countFor = (key: keyof typeof TAB_STATUSES, fallback: number) =>
    statusCounts ? TAB_STATUSES[key].reduce((sum, s) => sum + (statusCounts[s] ?? 0), 0) : fallback;

  const tabCounts: TabCounts = {
    all: statusCounts
      ? Object.values(statusCounts).reduce((sum, n) => sum + n, 0)
      : (pagination?.total ?? mappedOrders.length),
    progress: countFor('progress', mappedOrders.filter((o) => o.status === 'In Progress').length),
    shipped: countFor('shipped', mappedOrders.filter((o) => o.status === 'Shipped').length),
    delivered: countFor('delivered', mappedOrders.filter((o) => o.status === 'Delivered').length),
    canceled: countFor('canceled', mappedOrders.filter((o) => o.status === 'Returned' || o.status === 'Canceled').length),
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <main className="max-w-7xl mx-auto">
        <header className="px-4 pt-6 pb-3">
          <h1 className="text-2xl md:text-3xl font-extrabold">{isRTL ? 'طلباتي 🛍️' : 'My Orders 🛍️'}</h1>
          <p className="text-neutral-600">
            {isRTL ? 'تابعي الطلبات، أعيدي الشراء، أو اطلبِي الدعم.' : 'Track orders, buy again, or get support.'}
          </p>
        </header>

        {/* Sticky tabs */}
        <div className="sticky top-[84px] z-30 bg-white/90 backdrop-blur border-y border-neutral-100">
          <div className="max-w-7xl mx-auto px-4 py-2">
            <OrdersTabs
              lang={lang}
              brand={BRAND}
              tab={tab}
              setTab={(newTab) => {
                setTab(newTab);
                setCurrentPage(0);
              }}
              counts={tabCounts}
            />
          </div>
        </div>

        <section className="bg-neutral-50">
          <div className="max-w-7xl mx-auto px-4 py-6">
            {isLoading ? (
              <div className="rounded-2xl border border-neutral-200 p-12 bg-white text-center">
                <div className="text-4xl mb-3">⏳</div>
                <div className="text-lg font-semibold text-neutral-600">
                  {isRTL ? 'جاري تحميل طلباتك...' : 'Loading your orders...'}
                </div>
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-neutral-200 p-6 bg-white text-center">
                <div className="text-5xl mb-2">🧴</div>
                <div className="text-lg font-extrabold">
                  {isRTL ? 'لسّه ما طلبتيش توهّجك ✨' : "You haven't ordered your glow yet ✨"}
                </div>
                <p className="text-neutral-600 mt-1">
                  {isRTL ? 'ابدئي التسوق الآن — الأفضل مبيعًا بانتظارك.' : 'Start shopping — bestsellers are waiting.'}
                </p>
                <Link
                  href={getLocalizedPath('/catalog', lang)}
                  className="inline-block mt-3 px-4 py-2 rounded-2xl text-white font-semibold"
                  style={{ background: BRAND.primary }}
                >
                  {isRTL ? 'ابدئي التسوق' : 'Start shopping'}
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
                  {orders.map((o) => (
                    <OrderCard
                      key={o.id}
                      lang={lang}
                      brand={BRAND}
                      order={o}
                      onCancel={handleCancel}
                      onViewDetails={setDetailsId}
                    />
                  ))}
                </div>

                {pagination && pagination.lastPage > 1 && (
                  <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                      disabled={!pagination.hasPrevious}
                      className={`px-4 py-2 rounded-xl font-semibold ${
                        pagination.hasPrevious
                          ? 'bg-white border border-neutral-300 hover:bg-neutral-50'
                          : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                      }`}
                    >
                      {isRTL ? 'السابق' : 'Previous'}
                    </button>

                    <div className="px-4 py-2 bg-white border border-neutral-300 rounded-xl font-semibold">
                      {isRTL
                        ? `صفحة ${pagination.currentPage} من ${pagination.lastPage}`
                        : `Page ${pagination.currentPage} of ${pagination.lastPage}`}
                    </div>

                    <button
                      onClick={() => setCurrentPage((p) => Math.min(pagination.lastPage - 1, p + 1))}
                      disabled={!pagination.hasNext}
                      className={`px-4 py-2 rounded-xl font-semibold ${
                        pagination.hasNext
                          ? 'bg-white border border-neutral-300 hover:bg-neutral-50'
                          : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                      }`}
                    >
                      {isRTL ? 'التالي' : 'Next'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>

      {detailsOrder && (
        <OrderDetailsModal
          order={detailsOrder}
          brand={BRAND}
          lang={lang === 'ar' ? 'ar' : 'en'}
          statusLabel={getFixedT(lang, 'account')(`orders.statuses.${detailsOrder.status.toUpperCase()}`, {
            defaultValue: detailsOrder.status,
          })}
          onClose={() => setDetailsId(null)}
        />
      )}
    </div>
  );
}

/** Guests stay on the page and get a sign-in prompt instead of being sent to a login page. */
export default function OrdersPage() {
  const { needsLogin } = useRequireLogin();
  const isRTL = useAuthGateLocale() === 'ar';
  if (needsLogin) {
    return <LoginRequired message={isRTL ? 'سجّل دخولك عشان تشوف طلباتك وتتابعها.' : 'Sign in to see and track your orders.'} />;
  }
  return <OrdersContent />;
}
