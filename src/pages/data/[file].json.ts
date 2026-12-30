import type { APIRoute } from 'astro';
import events from '../../../data/events.json';
import sources from '../../../data/sources.json';
import stats from '../../../data/stats.json';

/** The figures, events and sources of the site, open for reuse. */
const files = { stats, events, sources };
export const getStaticPaths = () => Object.keys(files).map((file) => ({ params: { file } }));
export const GET: APIRoute = ({ params }) => new Response(JSON.stringify(files[params.file as keyof typeof files], null, 2));
