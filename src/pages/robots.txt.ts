import type { APIRoute } from 'astro';
import { absolute, path } from '../lib/paths';

/** Crawlers read robots.txt only at the root of a domain, so this takes effect with a custom domain. */
export const GET: APIRoute = () => new Response(`User-agent: *\nAllow: ${path()}\n\nSitemap: ${absolute('sitemap.xml')}\n`);
