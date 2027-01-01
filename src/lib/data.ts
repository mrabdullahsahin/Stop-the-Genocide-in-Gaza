import eventsJson from '../../data/events.json';
import mapCells from '../../data/map-cells.json';
import sourcesJson from '../../data/sources.json';
import stats from '../../data/stats.json';
import namesJson from '../../public/data/names.json?raw';
import { date, number, turkishSuffix, type Precision } from './format';
import { messages, type Lang, type Messages } from './i18n';
import { readPeople } from './names';

export { mapCells, stats };

export const GAZA_KM2 = 365;
const PREWAR_M2_PER_PERSON = 160;
const area = (heldPercent: number) => Math.round(GAZA_KM2 * (1 - heldPercent / 100));
const perPerson = (heldPercent: number) => Math.round(area(heldPercent) / stats.land.populationMillions);

/** The three states of the map. Area and land per person follow from the percentages in stats.json. */
export const land = [
  { area: GAZA_KM2, perPerson: PREWAR_M2_PER_PERSON, side: 1 },
  ...[stats.land.heldAtCeasefirePercent, stats.land.heldNowPercent].map((held) => ({
    area: area(held),
    perPerson: perPerson(held),
    side: Math.sqrt(perPerson(held) / PREWAR_M2_PER_PERSON),
  })),
];

const women = readPeople(JSON.parse(namesJson)).filter((p) => p.female).length;
/** Women and girls out of every 100 people on the list. */
export const womenOf100 = Math.round(women / stats.names.records * 100);

const d = stats.destruction;
const numbers: Record<string, number> = {
  total: stats.totals.killed,
  injured: stats.totals.injured,
  westBankKilled: stats.totals.westBankKilled,
  westBankChildren: stats.totals.westBankChildren,
  israeliSideKilled: stats.october7.israeliSideKilled,
  children: stats.names.children,
  infants: stats.names.infants,
  bornBefore1948: stats.names.bornBefore1948,
  adults: stats.totals.killed - stats.names.children - stats.names.bornBefore1948,
  namedRecords: stats.names.records,
  women: women,
  men: stats.names.records - women,
  unnamed: Math.max(0, stats.totals.killed - stats.names.records),
  classrooms: Math.floor(stats.names.children / 30),
  sinceCeasefire: stats.ceasefire.killed,
  recovered: stats.ceasefire.recovered,
  daysCounted: stats.ceasefire.daysCounted,
  daysWithAttacks: stats.ceasefire.daysWithAttacks,
  daysWithout: stats.ceasefire.daysCounted - stats.ceasefire.daysWithAttacks,
  heldAtCeasefire: stats.land.heldAtCeasefirePercent,
  heldNow: stats.land.heldNowPercent,
  populationMillions: stats.land.populationMillions,
  areaNow: land[2].area,
  hospitalsRest: 100 - d.hospitalsWorking,
  schoolsRest: 100 - d.schoolsUsable,
  waterRest: 100 - d.householdsWithWater,
  homeRest: 100 - d.peopleAtHome,
  buildingsRest: 100 - d.buildingsIntact,
  waterLitres: d.waterLitres,
  universities: d.universitiesDestroyed,
  facilities: d.healthFacilities,
  facilitiesOpen: d.healthFacilitiesOpen,
  students: d.studentsWithoutSchool,
  lifeChangingPercent: d.lifeChangingInjuriesPercent,
  surveyEstimate: stats.studies.survey.estimate,
  surveyMinistry: stats.studies.survey.ministry,
  surveyLow: stats.studies.survey.low,
  surveyHigh: stats.studies.survey.high,
};
const dates: Record<string, string> = {
  totalsDate: stats.totals.date,
  ceasefireDate: stats.ceasefire.date,
  recoveredDate: stats.ceasefire.recoveredDate,
  daysDate: stats.ceasefire.daysDate,
  namesDate: stats.names.date,
  mapDate: stats.land.date,
  destructionDate: stats.destruction.date,
};

export type NumberKey = keyof typeof numbers;
export const n = (key: string, lang: Lang) => number(numbers[key], lang);

/**
 * Fills {placeholders} from stats.json.
 *   {total}          a number, formatted for the language
 *   {mapDate}        a date, {mapDate:month} month and year only
 *   {heldNow:poss}   Turkish suffix that follows the number (poss, gen, loc)
 * Anything it does not know, such as {name} or {count}, is filled later in the browser.
 */
export function fill(text: string, lang: Lang): string {
  return text.replace(/\{(\w+)(?::(\w+))?\}/g, (match, key: string, option?: string) => {
    if (key in dates) return date(dates[key], lang, (option as Precision) ?? 'day');
    if (!(key in numbers)) return match;
    return option ? turkishSuffix(numbers[key], option) : number(numbers[key], lang);
  });
}

const cache = new Map<Lang, Messages>();
/** All texts of a language with the current numbers filled in. */
export function texts(lang: Lang): Messages {
  if (!cache.has(lang)) {
    const walk = (value: unknown): unknown =>
      typeof value === 'string'
        ? fill(value, lang)
        : Object.fromEntries(Object.entries(value as object).map(([k, v]) => [k, walk(v)]));
    cache.set(lang, walk(messages[lang]) as Messages);
  }
  return cache.get(lang)!;
}

export interface Source { org: string; ref?: string; url?: string }
export interface SourceLink { label: string; url?: string }

export function sourceLinks(list: Source[], lang: Lang): SourceLink[] {
  const orgs = messages[lang].orgs as Record<string, string>;
  return list.map(({ org, ref, url }) => {
    const detail = ref ? fill(ref, lang) : '';
    const tail = !detail ? '' : lang === 'ar' ? `، \u2066${detail}\u2069` : `, ${detail}`;
    return { label: (orgs[org] ?? org) + tail, url };
  });
}
export const sectionSources = (section: keyof typeof sourcesJson, lang: Lang) =>
  sourceLinks(sourcesJson[section] as Source[], lang);

interface EventRecord {
  id: string;
  date: string;
  precision: Precision;
  era: number;
  figure?: { value: number | string; atLeast: boolean; kind: string };
  sources: Source[];
  text: Record<Lang, { title: string; body: string }>;
}
export const eventRecords = eventsJson as unknown as EventRecord[];

export interface TimelineEvent {
  id: string; era: number; year: number; date: string; title: string; body: string; sources: SourceLink[];
  figure?: { text: string; label: string; stitches: number };
}

export function timeline(lang: Lang): TimelineEvent[] {
  const t = texts(lang);
  return eventRecords.map((e) => {
    const value = e.figure && (typeof e.figure.value === 'number' ? e.figure.value : numbers[e.figure.value === 'killed' ? 'total' : e.figure.value]);
    return {
      id: e.id,
      era: e.era,
      year: Number(e.date.slice(0, 4)),
      date: e.precision === 'long-ago' ? t.history.longAgo : date(e.date, lang, e.precision),
      title: fill(e.text[lang].title, lang),
      body: fill(e.text[lang].body, lang),
      sources: sourceLinks(e.sources, lang),
      figure: e.figure && value
        ? {
            text: number(value, lang) + (e.figure.atLeast ? '+' : ''),
            label: e.figure.kind === 'killed' ? t.history.killed : t.history.displaced,
            stitches: e.figure.kind === 'killed' ? Math.max(1, Math.round(value / 100)) : 0,
          }
        : undefined,
    };
  });
}

/** Every year since 1917. Years with an event are sewn. */
export function years() {
  const last = Number(stats.totals.date.slice(0, 4));
  const documented = new Set([...eventRecords.map((e) => Number(e.date.slice(0, 4))), last]);
  return Array.from({ length: last - 1917 + 1 }, (_, i) => ({ year: 1917 + i, sewn: documented.has(1917 + i) }));
}

/** The same years as stitches, in rows of ten. */
export function yearStrip() {
  const all = years();
  const decades: { start: number; years: { x: number; sewn: boolean }[] }[] = [];
  for (let i = 0; i < all.length; i += 10) {
    decades.push({ start: all[i].year, years: all.slice(i, i + 10).map(({ sewn }, x) => ({ x: x * 10, sewn })) });
  }
  return decades;
}
