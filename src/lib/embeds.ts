import { absolute, embedPath, homePath } from './paths';
import { dir, type Lang } from './i18n';

/** Iframe pieces have a page under /<lang>/embed/<widget>/. The others are plain HTML. */
export const frames = {
  cloth: 'width:100%;max-width:610px;height:377px',
  banner: 'position:sticky;top:0;z-index:9999;display:block;width:100%;height:55px',
  name: 'width:100%;max-width:377px;height:305px',
  map: 'width:100%;max-width:377px;height:610px',
} as const;
export type Widget = keyof typeof frames;
export const widgets = Object.keys(frames) as Widget[];

const mark = (size: number, color: string, gap: string) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 34 34" fill="none" aria-hidden="true"><path d="M7 27 27 7" stroke="${color}" stroke-width="10" stroke-linecap="round"/><path d="m7 7 20 20" stroke="${gap}" stroke-width="14"/><path d="m7 7 20 20" stroke="${color}" stroke-width="10" stroke-linecap="round"/></svg>`;

const HASHTAG = '#StopGenocideinGAZA';
export type Piece = Widget | 'ribbon' | 'label' | 'sash' | 'corner' | 'badge';

/** The code people paste into their own site. */
export function embedCode(lang: Lang, label: string): Record<Piece, string> {
  const home = absolute(homePath(lang));
  const iframe = (w: Widget) => `<iframe src="${absolute(embedPath(lang, w))}" title="${label}" loading="lazy" style="border:0;${frames[w]}"></iframe>`;
  // Pieces that stay at the edge of the window, whatever the site around them looks like
  const edge = (style: string, before = '') => `<a href="${home}" target="_blank" rel="noopener" title="${label}" style="position:fixed;z-index:9999;${style};font-family:system-ui,sans-serif;text-decoration:none;white-space:nowrap">${before}${HASHTAG}</a>`;
  const side = 'right:0;top:50%;transform:translateY(-50%);writing-mode:vertical-rl;direction:ltr';
  return {
    cloth: iframe('cloth'), banner: iframe('banner'), name: iframe('name'), map: iframe('map'),
    ribbon: edge(`${side};padding:42px 15px 17px;background:linear-gradient(90deg,#111 11px,#fff 11px calc(100% - 11px),#007A3D calc(100% - 11px));box-shadow:0 2px 13px rgba(17,17,17,.28);color:#111;font-weight:800;font-size:15px;line-height:20px`, '<i style="position:absolute;top:0;left:0;width:100%;height:32px;background:#CE1126;clip-path:polygon(0 0,100% 0,50% 100%)"></i>'),
    label: edge(`${side};padding:17px 10px 17px 19px;background:linear-gradient(#CE1126 33.3%,#fff 33.3% 66.6%,#007A3D 66.6%) left/8px 100% no-repeat #111;color:#fff;font-weight:700;font-size:15px;line-height:20px`),
    sash: edge('right:-76px;bottom:62px;transform:rotate(-45deg);direction:ltr;width:310px;box-sizing:border-box;padding:11px 0;text-align:center;background:linear-gradient(#111 8px,#fff 8px calc(100% - 8px),#007A3D calc(100% - 8px));box-shadow:0 2px 13px rgba(17,17,17,.28);color:#CE1126;font-weight:800;font-size:14px;line-height:24px'),
    corner: `<a href="${home}" target="_blank" rel="noopener" aria-label="${label}" title="${label}" style="position:fixed;right:21px;bottom:21px;z-index:9999;width:65px;height:65px;display:flex;align-items:center;justify-content:center;background:#fff;box-shadow:0 5px 21px rgba(17,17,17,.24)">${mark(44, '#CE1126', '#fff')}</a>`,
    badge: `<a href="${home}" target="_blank" rel="noopener" dir="${dir(lang)}" lang="${lang}" style="display:inline-flex;align-items:center;gap:13px;height:55px;padding:0 21px;background:#CE1126;color:#fff;font:700 17px/1 system-ui,sans-serif;text-decoration:none;white-space:nowrap">${mark(26, '#fff', '#CE1126')}${label}</a>`,
  };
}
