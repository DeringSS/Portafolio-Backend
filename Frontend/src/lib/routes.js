import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../i18n/index.js';

export const ROUTE_SLUGS = {
  home: { es: '', en: '' },
  projects: { es: 'proyectos', en: 'projects' },
  skills: { es: 'habilidades', en: 'skills' },
  experience: { es: 'experiencia', en: 'experience' },
  education: { es: 'educacion', en: 'education' },
  about: { es: 'sobre-mi', en: 'about' },
  contact: { es: 'contacto', en: 'contact' },
};

const SLUG_TO_KEY = Object.entries(ROUTE_SLUGS).reduce((acc, [key, langs]) => {
  if (langs.es) acc[langs.es] = key;
  if (langs.en) acc[langs.en] = key;
  return acc;
}, {});

export function getRoutePath(lang, key = 'home', params = {}) {
  const safeLang = isSupportedLanguage(lang) ? lang : DEFAULT_LANGUAGE;
  const slug = ROUTE_SLUGS[key]?.[safeLang] ?? '';
  let path = slug ? `/${safeLang}/${slug}` : `/${safeLang}`;

  if (params.slug) {
    path += `/${encodeURIComponent(params.slug)}`;
  }

  return path;
}

export function switchLanguagePath(pathname, targetLang) {
  const safeTarget = isSupportedLanguage(targetLang) ? targetLang : DEFAULT_LANGUAGE;
  const segments = String(pathname || '')
    .split('/')
    .filter(Boolean);

  if (segments.length === 0) {
    return `/${safeTarget}`;
  }

  const hasLangPrefix = isSupportedLanguage(segments[0]);
  const rest = hasLangPrefix ? segments.slice(1) : segments;

  if (rest.length === 0) {
    return `/${safeTarget}`;
  }

  const firstSeg = rest[0];
  const matchedKey = SLUG_TO_KEY[firstSeg];
  const tail = rest.slice(1).join('/');

  if (matchedKey) {
    const mappedSlug = ROUTE_SLUGS[matchedKey][safeTarget];
    const base = mappedSlug ? `/${safeTarget}/${mappedSlug}` : `/${safeTarget}`;
    return tail ? `${base}/${tail}` : base;
  }

  return `/${safeTarget}/${rest.join('/')}`;
}

export function useCurrentLang() {
  const { lang } = useParams();
  const { i18n } = useTranslation();

  if (isSupportedLanguage(lang)) {
    return lang;
  }

  const i18nLang = i18n.language?.slice(0, 2).toLowerCase();
  return isSupportedLanguage(i18nLang) ? i18nLang : DEFAULT_LANGUAGE;
}
