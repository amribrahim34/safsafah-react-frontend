import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { baseOptions } from './i18n-resources';

// The React-wired instance behind useTranslation. Client components only: LocaleProvider loads it.
void i18n.use(initReactI18next).init({
  ...baseOptions,
  react: {
    useSuspense: false, // Disable Suspense for SSR compatibility
  },
});

export default i18n;
