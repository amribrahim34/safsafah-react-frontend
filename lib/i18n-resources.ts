// Every translation file, imported once, for the instance in lib/i18n-core.ts. Translate with
// getFixedT from lib/i18n-helpers (server and client). react-i18next's useTranslation has no
// instance behind it here and would show raw keys.
import enHome from '../locales/en/home.json';
import arHome from '../locales/ar/home.json';
import enAbout from '../locales/en/about.json';
import arAbout from '../locales/ar/about.json';
import enContact from '../locales/en/contact.json';
import arContact from '../locales/ar/contact.json';
import enAccount from '../locales/en/account.json';
import arAccount from '../locales/ar/account.json';
import enQuize from '../locales/en/quize.json';
import arQuize from '../locales/ar/quize.json';
import enCheckout from '../locales/en/checkout.json';
import arCheckout from '../locales/ar/checkout.json';
import enCart from '../locales/en/cart.json';
import arCart from '../locales/ar/cart.json';
import enWalletPayment from '../locales/en/walletPayment.json';
import arWalletPayment from '../locales/ar/walletPayment.json';
import enProducts from '../locales/en/products.json';
import arProducts from '../locales/ar/products.json';
import enBlog from '../locales/en/blog.json';
import enCatalog from '../locales/en/catalog.json';
import enCommon from '../locales/en/common.json';
import enProductUi from '../locales/en/productUi.json';
import enLandingShared from '../locales/en/landingShared.json';
import enSeoLanding from '../locales/en/seoLanding.json';
import enRoutines from '../locales/en/routines.json';
import arBlog from '../locales/ar/blog.json';
import arCatalog from '../locales/ar/catalog.json';
import arCommon from '../locales/ar/common.json';
import arProductUi from '../locales/ar/productUi.json';
import arLandingShared from '../locales/ar/landingShared.json';
import arSeoLanding from '../locales/ar/seoLanding.json';
import arRoutines from '../locales/ar/routines.json';
import enBoxes from '../locales/en/boxes.json';
import arBoxes from '../locales/ar/boxes.json';

const resources = {
  en: {
    home: enHome,
    about: enAbout,
    contact: enContact,
    account: enAccount,
    quize: enQuize,
    checkout: enCheckout,
    cart: enCart,
    walletPayment: enWalletPayment,
    products: enProducts,
    blog: enBlog,
    catalog: enCatalog,
    common: enCommon,
    productUi: enProductUi,
    landingShared: enLandingShared,
    seoLanding: enSeoLanding,
    routines: enRoutines,
    boxes: enBoxes,
  },
  ar: {
    home: arHome,
    about: arAbout,
    contact: arContact,
    account: arAccount,
    quize: arQuize,
    checkout: arCheckout,
    cart: arCart,
    walletPayment: arWalletPayment,
    products: arProducts,
    blog: arBlog,
    catalog: arCatalog,
    common: arCommon,
    productUi: arProductUi,
    landingShared: arLandingShared,
    seoLanding: arSeoLanding,
    routines: arRoutines,
    boxes: arBoxes,
  },
};

export const namespaces = ['home', 'about', 'contact', 'account', 'quize', 'checkout', 'cart', 'walletPayment', 'products', 'blog', 'catalog', 'common', 'productUi', 'landingShared', 'seoLanding', 'routines', 'boxes'];

export const baseOptions = {
  resources,
  lng: 'ar', // default language, must be static to avoid SSR/client hydration mismatch
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false, // React already handles escaping
  },
  defaultNS: 'home',
  ns: namespaces,
};
