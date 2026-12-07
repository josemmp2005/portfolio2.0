import type { APIRoute } from 'astro';

export const prerender = true;

const routes = ['/', '/en/'];

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://portfolio-jmmp.netlify.app');
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map((path) => `  <url>\n    <loc>${new URL(path, base).href}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
};
