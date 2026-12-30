import ar from '../i18n/ar.json';
import de from '../i18n/de.json';
import en from '../i18n/en.json';
import es from '../i18n/es.json';
import fr from '../i18n/fr.json';
import id from '../i18n/id.json';
import it from '../i18n/it.json';
import tr from '../i18n/tr.json';

export const messages = { en, tr, ar, de, fr, es, it, id };
export type Lang = keyof typeof messages;
export type Messages = typeof en;

export const defaultLang: Lang = 'en';
export const languages: Record<Lang, string> = {
  en: 'English',
  tr: 'Türkçe',
  ar: 'العربية',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  it: 'Italiano',
  id: 'Bahasa Indonesia',
};
export const langs = Object.keys(languages) as Lang[];
export const ogLocales: Record<Lang, string> = {
  en: 'en_GB', tr: 'tr_TR', ar: 'ar_AR', de: 'de_DE', fr: 'fr_FR', es: 'es_ES', it: 'it_IT', id: 'id_ID',
};

export const dir = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');

/** The timeline page has a readable address in each language. */
export const timelineSlug: Record<Lang, string> = {
  en: 'timeline', tr: 'zaman-cizelgesi', ar: 'timeline', de: 'chronik',
  fr: 'chronologie', es: 'cronologia', it: 'cronologia', id: 'linimasa',
};
