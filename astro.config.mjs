import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://portfolio-jmmp.netlify.app',
  integrations: [],
  // Español en la raíz (/) e inglés en /en/: cada versión se genera en el build y Google indexa las dos.
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
  // Fuentes descargadas en el build y servidas desde el propio dominio:
  // sin peticiones a Google (más rápido y sin ceder la IP del visitante) y solo con los pesos que se usan.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Cormorant Garamond',
      cssVariable: '--font-heading',
      weights: [500, 600, 700],
      styles: ['normal'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'EB Garamond',
      cssVariable: '--font-body',
      weights: [400, 500],
      styles: ['normal'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-ui',
      weights: [500, 600, 700],
      styles: ['normal'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
