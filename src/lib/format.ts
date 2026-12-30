import type { Lang } from './i18n';

/** 75002 -> 75.002 / 75,002 / 75 002 */
export function number(value: number, lang: Lang): string {
  const [whole, fraction] = String(value).split('.');
  const english = lang === 'en' || lang === 'ar';
  const group = lang === 'fr' ? '\u202f' : english ? ',' : '.';
  return whole.replace(/\B(?=(\d{3})+$)/g, group) + (fraction ? (english ? '.' : ',') + fraction : '');
}

export type Precision = 'day' | 'month' | 'year' | 'long-ago';

export function date(iso: string, lang: Lang, precision: Precision = 'day'): string {
  if (precision === 'year') return String(Number(iso.slice(0, 4)));
  const locale = (lang === 'ar' ? 'ar-PS' : lang === 'en' ? 'en-GB' : lang) + '-u-nu-latn';
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale, {
    ...(precision === 'day' ? { day: 'numeric' as const } : {}),
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Turkish possessive suffix of a spoken number: 326 -> "sı" (326'sı). */
export function turkishPossessive(value: number): string {
  const s = String(value);
  const ones: Record<string, string> = { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u' };
  const tens: Record<string, string> = { 1: 'u', 2: 'si', 3: 'u', 4: 'ı', 5: 'si', 6: 'ı', 7: 'i', 8: 'i', 9: 'ı' };
  const last = s[s.length - 1];
  if (last !== '0') return ones[last];
  const previous = s[s.length - 2];
  if (previous && previous !== '0') return tens[previous];
  return s.length > 3 && s.endsWith('000') ? 'i' : 'ü';
}

export function turkishSuffix(value: number, kind: string): string {
  const base = turkishPossessive(value);
  const vowel = base[base.length - 1];
  if (kind === 'poss') return base;
  if (kind === 'gen') return `${base}n${vowel}n`;
  return base + (vowel === 'ı' || vowel === 'u' ? 'nda' : 'nde');
}
