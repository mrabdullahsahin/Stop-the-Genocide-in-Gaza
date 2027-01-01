/*
 * public/data/names.json, sorted by age:
 *   people   one entry per person, joined with ';'. First letter: m/f, capital M/F if born before 14 May 1948.
 *            Then the parts of the name as base-36 indexes into `en` and `ar`.
 *   ages     run lengths [age, count]
 *   pattern  the cloth, run-length encoded: '.' empty, R child, K adult, G born before 1948
 */
export interface NamesFile {
  people: string; ages: [number, number][]; en: string[]; ar: string[];
  pattern: { width: number; height: number; rle: string };
}
export interface Person { female: boolean; age: number; parts: number[] }

export const simplify = (s: string) =>
  s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z]/g, '');
export const simplifyArabic = (s: string) =>
  s.replace(/[\u064b-\u0652\u0640\s]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');

export function readPeople(file: Pick<NamesFile, 'people' | 'ages'>): Person[] {
  const ages = file.ages.flatMap(([age, count]) => Array<number>(count).fill(age));
  return file.people.split(';').map((p, i) => ({ female: /^f/i.test(p), age: ages[i], parts: p.slice(1).split(' ').map((x) => parseInt(x, 36)) }));
}
