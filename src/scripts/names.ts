import variants from './name-variants.json';
import { number } from '../lib/format';
import type { Lang } from '../lib/i18n';
import { readPeople, simplify, simplifyArabic, type NamesFile, type Person } from '../lib/names';

type Config = { lang: Lang } & Record<'url' | 'girl' | 'boy' | 'woman' | 'man' | 'aged' | 'infant' | 'count' | 'failed', string>;
const ROW = 104, GAP = 34, COLUMN = 340;

/** The list of everyone: search, filters, and only as many rows in the page as fit the window. */
export async function startNames(root: HTMLElement) {
  const t: Config = JSON.parse(root.querySelector('[data-config]')!.textContent!);
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const list = find('rows'), query = find<HTMLInputElement>('query'), total = find('count'), message = find('message'), none = find('none');
  const template = root.querySelector('template')!.content.firstElementChild as HTMLElement;
  const buttons = [...root.querySelectorAll<HTMLElement>('[data-filter]')];
  const chosen: Record<string, string> = { sex: '', age: '', order: '' };

  let file: NamesFile;
  try {
    const response = await fetch(t.url);
    if (!response.ok) throw new Error(String(response.status));
    file = await response.json();
  } catch { message.textContent = t.failed; return; }
  message.hidden = true;

  const people = readPeople(file);
  const arabicFirst = t.lang === 'ar';
  const name = (p: Person, table: string[]) => p.parts.map((i) => table[i]).join(' ');
  const keys = file.en.map((part) => part.split(/[\s-]+/).map(simplify).filter(Boolean)), keysArabic = file.ar.map((part) => part.split(/\s+/).map(simplifyArabic));
  let byName: Person[] | null = null;
  let shown = people, columns = 0, first = -1, last = -1;

  const sorted = () => {
    if (byName) return byName;
    const compare = new Intl.Collator(arabicFirst ? 'ar' : 'en').compare, table = arabicFirst ? file.ar : file.en;
    byName = people.map((p) => ({ p, name: name(p, table) })).sort((a, b) => compare(a.name, b.name)).map((x) => x.p);
    return byName;
  };

  /** For one typed word: sets of name parts. A person matches if they have a part from every set of one group. */
  function groups(word: string): Set<number>[][] {
    const arabic = /[\u0600-\u06ff]/.test(word), key = arabic ? simplifyArabic(word) : simplify(word);
    const matching = (test: (k: string) => boolean) => new Set((arabic ? keysArabic : keys).flatMap((words, i) => (words.some(test) ? [i] : [])));
    if (!key) return [];
    const spellings = arabic ? [] : (variants as Record<string, string[]>)[key] ?? [];
    return [[matching((k) => k.startsWith(key))], ...spellings.map((s) => s.split(/[\s-]+/).map((w) => { const k = simplify(w); return matching((x) => x === k); }))];
  }

  function update() {
    const words = query.value.trim().split(/\s+/).map(groups).filter((g) => g.length);
    const [low, high] = chosen.age ? chosen.age.split('-').map(Number) : [0, 200];
    shown = (chosen.order ? sorted() : people).filter((p) =>
      (!chosen.sex || p.female === (chosen.sex === 'f')) && p.age >= low && p.age <= high
      && words.every((options) => options.some((sets) => sets.every((set) => p.parts.some((i) => set.has(i))))));
    total.textContent = t.count.replace('{count}', number(shown.length, t.lang));
    none.hidden = shown.length > 0;
    first = -1;
    layout();
    // Someone who filters far down the list wants to see the new beginning
    if (list.getBoundingClientRect().top < 0) root.querySelector('.bar')!.parentElement!.scrollIntoView();
  }

  function layout() {
    columns = Math.max(1, Math.floor((list.clientWidth + GAP) / (COLUMN + GAP)));
    list.style.height = `${Math.ceil(shown.length / columns) * ROW}px`;
    draw();
  }

  function draw() {
    const top = -list.getBoundingClientRect().top, rows = Math.ceil(shown.length / columns);
    const from = Math.max(0, Math.floor(top / ROW) - 4), to = Math.min(rows, Math.ceil((top + window.innerHeight) / ROW) + 4);
    if (from === first && to === last) return;
    first = from; last = to;
    const width = `calc((100% - ${(columns - 1) * GAP}px) / ${columns})`;
    list.replaceChildren(...shown.slice(from * columns, Math.max(from, to) * columns).map((p, i) => {
      const li = template.cloneNode(true) as HTMLElement, at = from * columns + i, column = at % columns;
      const [main, other] = li.querySelectorAll<HTMLElement>('.main, .other');
      const latin = name(p, file.en), arabic = name(p, file.ar);
      main.textContent = arabicFirst ? arabic : latin; main.lang = arabicFirst ? 'ar' : 'en';
      other.textContent = arabicFirst ? latin : arabic; other.lang = arabicFirst ? 'en' : 'ar';
      li.querySelector('b')!.textContent = p.age < 18 ? (p.female ? t.girl : t.boy) : p.female ? t.woman : t.man;
      li.querySelector('.who span')!.textContent = p.age ? t.aged.replace('{age}', String(p.age)) : t.infant;
      li.style.cssText = `--tone:var(--${p.female ? 'woman' : 'man'});width:${width};top:${Math.floor(at / columns) * ROW}px;inset-inline-start:calc((100% + ${GAP}px) / ${columns} * ${column})`;
      li.setAttribute('aria-setsize', String(shown.length)); li.setAttribute('aria-posinset', String(at + 1));
      return li;
    }));
  }

  buttons.forEach((b) => b.addEventListener('click', () => {
    const { filter, value } = b.dataset as { filter: string; value: string };
    chosen[filter] = value;
    buttons.filter((x) => x.dataset.filter === filter).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    update();
  }));
  let waiting = 0;
  query.addEventListener('input', () => { clearTimeout(waiting); waiting = window.setTimeout(update, 120); });
  window.addEventListener('scroll', draw, { passive: true });
  let width = 0;
  new ResizeObserver(() => { if (list.clientWidth !== width) { width = list.clientWidth; first = -1; layout(); } }).observe(list);
  update();
}
