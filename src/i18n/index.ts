import { translations, type Lang } from '../data/translations';

export const LANGS: Lang[] = ['es', 'en'];

/** Idioma de la página actual a partir de Astro.currentLocale (por defecto, español). */
export function getLang(locale: string | undefined): Lang {
  return locale === 'en' ? 'en' : 'es';
}

export function getTranslations(locale: string | undefined) {
  return translations[getLang(locale)];
}

/** Ruta de la portada en cada idioma: el español vive en la raíz y el inglés en /en/. */
export function homePath(lang: Lang) {
  return lang === 'en' ? '/en/' : '/';
}
