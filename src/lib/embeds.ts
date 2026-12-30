import { absolute, embedPath, homePath } from './paths';
import { dir, type Lang } from './i18n';

/** Iframe pieces have a page under /<lang>/embed/<widget>/. Corner and badge are plain HTML. */
export const frames = {
  cloth: 'width:100%;max-width:610px;height:377px',
  banner: 'display:block;width:100%;height:55px',
  name: 'width:100%;max-width:377px;height:305px',
  map: 'width:100%;max-width:377px;height:610px',
} as const;
export type Widget = keyof typeof frames;
export const widgets = Object.keys(frames) as Widget[];

const mark = (size: number, color: string, gap: string) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 34 34" fill="none" aria-hidden="true"><path d="M7 27 27 7" stroke="${color}" stroke-width="10" stroke-linecap="round"/><path d="m7 7 20 20" stroke="${gap}" stroke-width="14"/><path d="m7 7 20 20" stroke="${color}" stroke-width="10" stroke-linecap="round"/></svg>`;

/** The code people paste into their own site. */
export function embedCode(lang: Lang, label: string): Record<Widget | 'corner' | 'badge', string> {
  const home = absolute(homePath(lang));
  const iframe = (w: Widget) => `<iframe src="${absolute(embedPath(lang, w))}" title="${label}" loading="lazy" style="border:0;${frames[w]}"></iframe>`;
  return {
    cloth: iframe('cloth'), banner: iframe('banner'), name: iframe('name'), map: iframe('map'),
    corner: `<a href="${home}" target="_blank" rel="noopener" aria-label="${label}" title="${label}" style="position:fixed;right:21px;bottom:21px;z-index:9999;width:65px;height:65px;display:flex;align-items:center;justify-content:center;background:#fff;box-shadow:0 5px 21px rgba(17,17,17,.24)">${mark(44, '#CE1126', '#fff')}</a>`,
    badge: `<a href="${home}" target="_blank" rel="noopener" dir="${dir(lang)}" lang="${lang}" style="display:inline-flex;align-items:center;gap:13px;height:55px;padding:0 21px;background:#CE1126;color:#fff;font:700 17px/1 system-ui,sans-serif;text-decoration:none;white-space:nowrap">${mark(26, '#fff', '#CE1126')}${label}</a>`,
  };
}
