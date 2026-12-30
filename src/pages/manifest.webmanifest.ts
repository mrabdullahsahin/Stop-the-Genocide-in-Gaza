import type { APIRoute } from 'astro';
import { texts } from '../lib/data';
import { path } from '../lib/paths';

export const GET: APIRoute = () => {
  const t = texts('en');
  return new Response(JSON.stringify({
    name: t.seo.homeTitle, short_name: t.site.name, description: t.seo.homeDescription, start_url: path(), scope: path(),
    display: 'browser', background_color: '#f4f4f1', theme_color: '#f4f4f1',
    icons: [
      { src: path('icon-192.png'), sizes: '192x192', type: 'image/png' },
      { src: path('icon-512.png'), sizes: '512x512', type: 'image/png' },
      { src: path('icon-maskable.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2), { headers: { 'Content-Type': 'application/manifest+json' } });
};
