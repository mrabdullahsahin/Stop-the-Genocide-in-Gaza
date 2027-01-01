/** Checks the content before a build: complete translations, known placeholders, a source under every event, sane figures. */
import { readFile, readdir } from 'node:fs/promises';

const read = async (path) => JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'));
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };

const languages = (await readdir(new URL('../src/i18n/', import.meta.url))).map((f) => f.replace('.json', ''));
const [stats, events, sources] = await Promise.all(['data/stats.json', 'data/events.json', 'data/sources.json'].map(read));
const messages = Object.fromEntries(await Promise.all(languages.map(async (l) => [l, await read(`src/i18n/${l}.json`)])));

const flatten = (value, prefix = '') => Object.entries(value).flatMap(([k, v]) => (typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[prefix + k, v]]));
const placeholders = (text) => [...new Set([...text.matchAll(/\{(\w+)(?::\w+)?\}/g)].map((m) => m[1]))].sort().join(',');

// Known placeholders are the keys in src/lib/data.ts plus the ones the browser fills in
const source = await readFile(new URL('../src/lib/data.ts', import.meta.url), 'utf8');
const block = (name) => [...source.split(`const ${name}: Record<string,`)[1].split('\n};')[0].matchAll(/^  (\w+):/gm)].map((m) => m[1]);
const known = new Set([...block('numbers'), ...block('dates'), 'name', 'count', 'childCount', 'age', 'spellings']);

const english = Object.fromEntries(flatten(messages.en));
for (const lang of languages) {
  const texts = Object.fromEntries(flatten(messages[lang]));
  for (const [key, text] of Object.entries(english)) {
    check(texts[key]?.trim(), `${lang}: "${key}" is missing`);
    if (texts[key]) check(placeholders(texts[key]) === placeholders(text), `${lang}: "${key}" has {${placeholders(texts[key])}}, English has {${placeholders(text)}}`);
  }
  for (const key of Object.keys(texts)) check(key in english, `${lang}: "${key}" is not in English`);
}
for (const [key, text] of Object.entries(english)) for (const p of placeholders(text).split(',').filter(Boolean)) check(known.has(p), `en: "${key}" uses the unknown {${p}}`);

const organisations = new Set(Object.keys(messages.en.orgs));
const checkSources = (list, where) => {
  check(Array.isArray(list) && list.length > 0, `${where}: no source`);
  for (const s of list ?? []) {
    check(s.org, `${where}: source without an organisation`);
    if (s.url) check(/^https:\/\//.test(s.url), `${where}: ${s.url} is not an https address`);
    if (/^[A-Z]{2,5}$/.test(s.org) && !['AP', 'AFP', 'LSHTM', 'NPR', 'BDS'].includes(s.org)) check(organisations.has(s.org), `${where}: organisation ${s.org} has no name in src/i18n`);
  }
};
const ids = new Set();
events.forEach((e, i) => {
  const where = `event ${e.id}`;
  check(!ids.has(e.id), `${where}: id used twice`); ids.add(e.id);
  check(/^[a-z0-9-]+$/.test(e.id), `${where}: use lower-case letters, digits and hyphens in the id`);
  check(/^\d{4}-\d{2}-\d{2}$/.test(e.date), `${where}: date must be YYYY-MM-DD`);
  check(['day', 'month', 'year', 'long-ago'].includes(e.precision), `${where}: unknown precision ${e.precision}`);
  check(e.era >= 0 && e.era <= 6, `${where}: era must be 0 to 6`);
  if (i) check(e.date.slice(0, 4) >= events[i - 1].date.slice(0, 4) && e.era >= events[i - 1].era, `${where}: not in order of time`);
  checkSources(e.sources, where);
  for (const lang of languages) {
    check(e.text[lang]?.title && e.text[lang]?.body, `${where}: no ${lang} text`);
    for (const p of placeholders(`${e.text[lang]?.title} ${e.text[lang]?.body}`).split(',').filter(Boolean)) check(known.has(p), `${where}: ${lang} uses the unknown {${p}}`);
  }
});
for (const [section, list] of Object.entries(sources)) checkSources(list, `section ${section}`);

for (const [key, value] of flatten(stats)) {
  if (/date$/i.test(key) || key.endsWith('until')) check(/^\d{4}-\d{2}-\d{2}$/.test(value), `stats: ${key} must be YYYY-MM-DD`);
  else check(typeof value === 'number' && value >= 0, `stats: ${key} must be a number`);
}
const { names, totals, ceasefire } = stats;
check(names.children + names.bornBefore1948 < totals.killed && names.infants < names.children, 'stats: the parts are larger than the whole');
check(names.records <= totals.killed, 'stats: more names than people killed');
check(ceasefire.daysWithAttacks <= ceasefire.daysCounted, 'stats: more days with attacks than days');

const list = await read('public/data/names.json');
check(list.people.split(';').length === names.records, `names.json has ${list.people.split(';').length} people, stats.json says ${names.records}`);

if (errors.length) { console.error(`${errors.length} problem(s):\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log(`Content is complete: ${languages.length} languages, ${events.length} events, ${Object.keys(english).length} texts.`);
