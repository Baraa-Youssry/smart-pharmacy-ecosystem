import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import ar from './locales/ar.json';
import en from './locales/en.json';

const resources = {
  ar: { translation: ar },
  en: { translation: en },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'ar',
    supportedLngs: ['ar', 'en'],
    defaultNS: 'translation',
    ns: ['translation'],
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'smart-pharmacy-locale',
    },
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    lng: undefined, // let the detector decide
  });

// Keep <html lang> and <html dir> in sync so RTL works with one system.
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
});

const currentLng = i18n.language || 'ar';
document.documentElement.lang = currentLng;
document.documentElement.dir = currentLng === 'ar' ? 'rtl' : 'ltr';

export default i18n;
