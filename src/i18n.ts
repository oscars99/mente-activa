import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { LANG } from './config';
import en from './locales/en.json';
import es from './locales/es.json';

void i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: LANG,
  fallbackLng: LANG,
  interpolation: { escapeValue: false },
});

export default i18n;
