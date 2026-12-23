'use client';

import { useRequireLogin } from '@/hooks/useRequireLogin';
import LoginRequired from '@/components/auth/LoginRequired';
import { useLocale as useAuthGateLocale } from '@/lib/locale-navigation';

import { useParams } from 'next/navigation';
import { getFixedT } from '@/lib/i18n-helpers';
import { BRAND } from '@/content/brand';
import { useAppSelector } from '@/store/hooks';

import OverviewHeader from './_components/OverviewHeader';
import OrdersList from './_components/OrdersList';
import WishlistGrid from './_components/WishlistGrid';
import BeautyProfileCard from './_components/BeautyProfileCard';
import AddressesPayments from './_components/AddressesPayments';
import SupportLinks from './_components/SupportLinks';
import CollaboratorLink from './_components/CollaboratorLink';
import RewardsWallet from './_components/RewardsWallet';
import DeleteAccount from './_components/DeleteAccount';

import type {
  OverviewHeaderTranslations,
  OrdersListTranslations,
  WishlistGridTranslations,
  BeautyProfileTranslations,
  AddressesTranslations,
  SupportTranslations,
} from './_components/_types';
import { dirFor } from '@/lib/locale-codes';

function ProfileContent() {
  const params = useParams();
  const locale = params?.locale as string | undefined;
  const lang = (locale === 'en' || locale === 'ar') ? locale : 'ar';

  const t = getFixedT(lang, 'account');

  const user = useAppSelector((state) => state.auth.user);
  const isLoading = useAppSelector((state) => state.auth.isLoading);

  const overviewT = t('overview', { returnObjects: true }) as OverviewHeaderTranslations;
  const ordersT = t('orders', { returnObjects: true }) as OrdersListTranslations;
  const wishlistT = t('wishlist', { returnObjects: true }) as WishlistGridTranslations;
  const beautyT = t('beautyProfile', { returnObjects: true }) as BeautyProfileTranslations;
  const addressesT = t('addresses', { returnObjects: true }) as AddressesTranslations;
  const supportT = t('support', { returnObjects: true }) as SupportTranslations;

  const pageLoading = t('page.loading');

  if (isLoading && !user) {
    return (
      <div
        className="min-h-screen bg-white text-neutral-900"
        dir={dirFor(lang === 'ar')}
      >
        <main className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div
                className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4"
                style={{ borderColor: BRAND.primary }}
              />
              <p className="text-neutral-600">{pageLoading}</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-white text-neutral-900"
      dir={dirFor(lang === 'ar')}
    >

      <main className="max-w-7xl mx-auto px-4 py-6">
        {user && (
          <OverviewHeader brand={BRAND} lang={lang} user={user} t={overviewT} />
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] items-start mt-4">
          <div className="space-y-6">
            <OrdersList brand={BRAND} lang={lang} t={ordersT} />
            <WishlistGrid brand={BRAND} t={wishlistT} />
            <BeautyProfileCard brand={BRAND} lang={lang} t={beautyT} />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24">
            <RewardsWallet brand={BRAND} lang={lang} />
            <CollaboratorLink lang={lang} />
            <AddressesPayments brand={BRAND} lang={lang} t={addressesT} />
            {/* <SettingsPanel brand={BRAND} lang={lang} user={user} t={settingsT} /> */}
            <SupportLinks brand={BRAND} lang={lang} t={supportT} />
            <DeleteAccount lang={lang} />
          </aside>
        </div>
      </main>

    </div>
  );
}

/** Guests stay on the page and get a sign-in prompt instead of being sent to a login page. */
export default function ProfilePage() {
  const { needsLogin } = useRequireLogin();
  const isRTL = useAuthGateLocale() === 'ar';
  if (needsLogin) {
    return <LoginRequired message={isRTL ? 'سجّل دخولك عشان تشوف حسابك وطلباتك وعناوينك.' : 'Sign in to see your account, orders and addresses.'} />;
  }
  return <ProfileContent />;
}
