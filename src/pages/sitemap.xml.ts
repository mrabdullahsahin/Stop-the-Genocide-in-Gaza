import type { APIRoute } from 'astro';
import { stats } from '../lib/data';
import { langs } from '../lib/i18n';
import { absolute, homePath, timelinePath } from '../lib/paths';

/** Every indexable page, with its versions in the other languages. */
export const GET: APIRoute = () => {
  const entries = [homePath, timelinePath].flatMap((page) => {
    const alternates = [
      ...langs.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absolute(page(l))}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(page('en'))}"/>`,
    ].join('\n');
    return langs.map((l) => `  <url>\n    <loc>${absolute(page(l))}</loc>\n    <lastmod>${stats.totals.date}</lastmod>\n${alternates}\n  </url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
