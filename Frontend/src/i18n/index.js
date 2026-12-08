import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './locales/es.json';
import en from './locales/en.json';

export const SUPPORTED_LANGUAGES = ['es', 'en'];
export const DEFAULT_LANGUAGE = 'es';
const LANG_STORAGE_KEY = 'portfolio_lang';

export function isSupportedLanguage(lang) {
  return SUPPORTED_LANGUAGES.includes(lang);
}

export function getSavedLanguage() {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLanguage(stored)) return stored;
  } catch {
    // Silencioso si localStorage no está disponible
  }
  const browserLang = navigator.language?.slice(0, 2).toLowerCase();
  if (isSupportedLanguage(browserLang)) return browserLang;
  return DEFAULT_LANGUAGE;
}

export function saveLanguage(lang) {
  if (!isSupportedLanguage(lang) || typeof window === 'undefined') return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignorar si está restringido
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
}

export function buildLangPath(lang, subPath = '') {
  const safeLang = isSupportedLanguage(lang) ? lang : DEFAULT_LANGUAGE;
  const normalized = String(subPath || '').replace(/^\/+/, '');
  return normalized ? `/${safeLang}/${normalized}` : `/${safeLang}`;
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      es: { translation: es },
      en: { translation: en },
    },
    lng: getSavedLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    interpolation: {
      escapeValue: false,
    },
  });
}

export default i18n;
