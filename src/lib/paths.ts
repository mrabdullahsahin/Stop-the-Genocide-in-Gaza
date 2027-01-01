import { timelineSlug, type Lang } from './i18n';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Path inside the site, with the GitHub Pages base path in front. */
export const path = (p = '') => `${base}/${p.replace(/^\//, '')}`;

/** Absolute URL, for canonical links, share links and embeds. */
export const absolute = (p = '') => new URL(path(p), import.meta.env.SITE).href;

export const homePath = (lang: Lang) => `${lang}/`;
export const timelinePath = (lang: Lang) => `${lang}/${timelineSlug[lang]}/`;
export const namesPath = (lang: Lang) => `${lang}/names/`;
export const actPath = (lang: Lang) => `${lang}/act/`;
/** The pages that exist in every language. */
export const pagePaths = { home: homePath, timeline: timelinePath, names: namesPath, act: actPath };
export type Page = keyof typeof pagePaths;
export const embedPath = (lang: Lang, widget: string) => `${lang}/embed/${widget}/`;

export const repository = 'https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza';
export const reportUrl = `${repository}/issues/new?template=data-correction.yml`;
