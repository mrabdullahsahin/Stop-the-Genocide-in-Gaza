import variants from './name-variants.json';
import { number, turkishPossessive } from '../lib/format';
import type { Lang } from '../lib/i18n';
import { simplify, simplifyArabic, type NamesFile } from '../lib/names';

interface Config {
  lang: Lang; total: number; namesUrl: string;
  search: Record<string, string>;
  cloth: { unnamed: string; aged: string; infant: string };
}

const CHILD = 1, ADULT = 2, ELDER = 3;
type Color = 1 | 2 | 3;
type Layer = 'infant' | Color;
const LAYERS: Layer[] = ['infant', CHILD, ADULT, ELDER];
const THREAD: Record<Color, [string, string, string]> = {
  [CHILD]: ['#CE1126', '#A50C1C', '#E4485A'],
  [ADULT]: ['#111111', '#000000', '#4A4A4A'],
  [ELDER]: ['#007A3D', '#005A2C', '#3E9C6A'],
};
const LINEN = '#F4F4F1';
const HOLE = '#8A8A86';
const EMPTY = -1, UNNAMED = -2;
const LAST_STEP = 6;
const HEADER = 64;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function startCloth(root: HTMLElement) {
  const config: Config = JSON.parse(root.querySelector('[data-cloth-config]')!.textContent!);
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const panels = [...root.querySelectorAll<HTMLElement>('.panel')];
  const canvas = root.querySelector('canvas')!;
  const frame = canvas.parentElement!;
  const tip = root.querySelector<HTMLElement>('[data-tip]')!;
  const [tipName, tipArabic, tipAge] = [...tip.children] as HTMLElement[];
  const rail = [...root.querySelectorAll<HTMLElement>('[data-go]')];
  const input = root.querySelector<HTMLInputElement>('#name')!;
  const headline = root.querySelector<HTMLElement>('[data-headline]')!;
  const detail = root.querySelector<HTMLElement>('[data-detail]')!;
  const shareButton = root.querySelector<HTMLElement>('[data-share-name]')!;
  const { lang } = config;
  const touch = window.matchMedia('(pointer: coarse)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The cloth
  let W = 0, H = 0;
  let cells = new Uint8Array(0);
  let owner = new Int32Array(0);   // cell -> person
  let place = new Int32Array(0);   // person -> cell
  let ages = new Uint8Array(0);
  let people: string[] = [];
  let en: string[] = [], ar: string[] = [];
  const byName = new Map<string, number[]>();
  const bySimpleName = new Map<string, string[]>();
  let byArabicName: Map<string, number[]> | null = null;
  let focusX = 0, focusY = 0;

  // Drawing
  let sprites: Record<Color, HTMLCanvasElement[]>;
  let layers: Record<Layer, HTMLCanvasElement> | null = null;
  let layerScale = 0;
  let width = 0, height = 0, dpr = 1, fit = 1;
  let view = { x: 0, y: 0, s: 1 };
  let position = 0, target = 0;      // where the camera is and the step it moves to, 0 to 6
  let panX = 0, panY = 0, panGoalX = 0, panGoalY = 0;   // how far the cloth was dragged, in stitches
  let drag: { x: number; y: number; panX: number; panY: number } | null = null;
  let highlight = 0, highlightTarget = 0;
  let matches: number[] = [];
  let matchSet = new Set<number>();
  let pending = 0, lastFrame = 0;

  const parts = (i: number) => people[i].slice(1).split(' ').map((p) => parseInt(p, 36));
  const fullName = (i: number) => ({ en: parts(i).map((p) => en[p]).join(' '), ar: parts(i).map((p) => ar[p]).join(' ') });

  function givenName(i: number): string {
    const [first, second = ''] = parts(i).slice(0, 2).map((p) => en[p]).join(' ').split(' ');
    const joined = ['Abdel', 'Abd', 'Abu'].includes(first) || ['Al-Din', 'Al-Huda'].includes(second);
    return joined ? `${first} ${second}` : first;
  }
  function givenArabic(i: number): string {
    const words = parts(i).map((p) => ar[p]).join(' ').split(' ');
    return words.length > 1 && (/^(عبد|ابو|أبو)$/.test(words[0]) || words[1] === 'الدين') ? `${words[0]} ${words[1]}` : words[0];
  }

  function load(file: NamesFile) {
    W = file.pattern.width; H = file.pattern.height;
    cells = new Uint8Array(W * H);
    const code: Record<string, number> = { '.': 0, R: CHILD, K: ADULT, G: ELDER };
    let at = 0;
    for (const [, letter, run] of file.pattern.rle.matchAll(/([.RKG])([0-9a-z]+)/g)) {
      const length = parseInt(run, 36);
      cells.fill(code[letter], at, at + length);
      at += length;
    }
    extend(config.total - cells.reduce((sum, c) => sum + (c ? 1 : 0), 0));

    people = file.people.split(';'); en = file.en; ar = file.ar;
    ages = new Uint8Array(people.length);
    let start = 0;
    for (const [age, count] of file.ages) { ages.fill(age, start, start + count); start += count; }

    // Hand out the stitches of each colour in order of age
    const queue: Record<number, number[]> = { [CHILD]: [], [ADULT]: [], [ELDER]: [] };
    people.forEach((p, i) => queue[/^[MF]/.test(p) ? ELDER : ages[i] < 18 ? CHILD : ADULT].push(i));
    owner = new Int32Array(W * H).fill(EMPTY);
    place = new Int32Array(people.length);
    const next: Record<number, number> = { [CHILD]: 0, [ADULT]: 0, [ELDER]: 0 };
    cells.forEach((c, cell) => {
      if (!c) return;
      const person = queue[c][next[c]++];
      owner[cell] = person ?? UNNAMED;
      if (person !== undefined) place[person] = cell;
    });

    people.forEach((_, i) => {
      const name = givenName(i);
      if (byName.has(name)) byName.get(name)!.push(i);
      else {
        byName.set(name, [i]);
        const key = simplify(name);
        bySimpleName.set(key, [...(bySimpleName.get(key) ?? []), name]);
      }
    });
    chooseFocus();
    sprites = { [CHILD]: thread(CHILD), [ADULT]: thread(ADULT), [ELDER]: thread(ELDER) };
    resize(); measure();
    position = target;
    requestDraw();
    if (input.value) search(input.value);
  }

  /** Deaths reported after the pattern was made are sewn on at the frayed edge. */
  function extend(extra: number) {
    if (extra <= 0) return;
    const rows = Math.ceil(extra / W) + 1;
    const longer = new Uint8Array(W * (H + rows));
    longer.set(cells);
    const depth = new Int32Array(W);
    cells.forEach((c, i) => { if (c) depth[i % W] = Math.floor(i / W); });
    for (let y = 0; extra > 0; y++) for (let x = 0; x < W && extra > 0; x++) if (depth[x] < y) { longer[y * W + x] = ADULT; extra--; }
    cells = longer; H += rows;
  }

  /** The opening stitch is Carmel's. Move her to a spot near the middle of the first rows. */
  function chooseFocus() {
    let infants = 0; while (ages[infants] === 0) infants++;
    let best = 0, distance = Infinity, carmel = -1;
    for (let i = 0; i < infants; i++) {
      const x = place[i] % W, y = Math.floor(place[i] / W), d = Math.abs(x - 222) + Math.abs(y - 9) * 3;
      if (cells[place[i]] === CHILD && d < distance) { distance = d; best = i; }
      if (carmel < 0 && givenName(i) === 'Carmel') carmel = i;
    }
    if (carmel >= 0 && carmel !== best) {
      [place[carmel], place[best]] = [place[best], place[carmel]];
      owner[place[carmel]] = carmel; owner[place[best]] = best; best = carmel;
    }
    focusX = place[best] % W + 0.5; focusY = Math.floor(place[best] / W) + 0.5;
  }

  /** One stitch as twisted thread, in three sizes. */
  function thread(color: Color) {
    const [base, dark, light] = THREAD[color];
    return [900, 160, 40].map((size) => {
      const c = document.createElement('canvas'); c.width = c.height = size;
      const g = c.getContext('2d')!; g.lineCap = 'round';
      const inset = size * 0.2, thick = size * 0.29;
      const line = (x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
      const strand = (x0: number, y0: number, x1: number, y1: number) => {
        g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = thick * 1.05; line(x0, y0 + size * 0.022, x1, y1 + size * 0.022);
        g.strokeStyle = base; g.lineWidth = thick; line(x0, y0, x1, y1);
        if (size < 100) return;
        const length = Math.hypot(x1 - x0, y1 - y0), twists = size > 500 ? 26 : 10, gap = (length + thick) / twists;
        g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
        g.beginPath(); g.moveTo(0, -thick / 2); g.lineTo(length, -thick / 2); g.arc(length, 0, thick / 2, -Math.PI / 2, Math.PI / 2);
        g.lineTo(0, thick / 2); g.arc(0, 0, thick / 2, Math.PI / 2, Math.PI * 1.5); g.clip();
        for (let q = -2; q < twists + 2; q++) {
          const x = -thick / 2 + q * gap;
          g.lineWidth = gap * 0.3; g.strokeStyle = dark; g.beginPath(); g.moveTo(x, thick / 2); g.quadraticCurveTo(x + gap * 0.7, 0, x + gap * 1.6, -thick / 2); g.stroke();
          g.lineWidth = gap * 0.16; g.strokeStyle = light; g.beginPath(); g.moveTo(x + gap * 0.42, thick / 2); g.quadraticCurveTo(x + gap * 1.12, 0, x + gap * 2.02, -thick / 2); g.stroke();
        }
        g.restore();
      };
      strand(inset, size - inset, size - inset, inset); strand(inset, inset, size - inset, size - inset);
      return c;
    });
  }

  function resize() {
    width = frame.offsetWidth; height = frame.offsetHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    if (!W || !width) return;
    fit = Math.min((width - 42) / W, (height - 42) / H);
    const scale = clamp(Math.ceil(fit * dpr), 3, 7);
    if (scale !== layerScale) { layerScale = scale; paintLayers(); }
  }

  /** The whole cloth, one image per group so each can fade on its own. */
  function paintLayers() {
    const s = layerScale;
    const blank = () => { const c = document.createElement('canvas'); c.width = W * s; c.height = H * s; return c; };
    layers = { infant: blank(), [CHILD]: blank(), [ADULT]: blank(), [ELDER]: blank() } as Record<Layer, HTMLCanvasElement>;
    const contexts = Object.fromEntries(LAYERS.map((l) => [l, layers![l].getContext('2d')!])) as Record<Layer, CanvasRenderingContext2D>;
    cells.forEach((c, i) => {
      if (!c) return;
      const color = c as Color, x = (i % W) * s, y = Math.floor(i / W) * s, person = owner[i];
      const g = contexts[color === CHILD && ages[person] === 0 ? 'infant' : color];
      if (person === UNNAMED) { g.fillStyle = HOLE; g.fillRect(x + s * 0.3, y + s * 0.3, s * 0.4, s * 0.4); return; }
      g.globalAlpha = 0.86; g.fillStyle = THREAD[color][0]; g.fillRect(x, y, s, s);
      g.globalAlpha = 1; g.drawImage(sprites[color][2], x - s * 0.06, y - s * 0.06, s * 1.12, s * 1.12);
    });
  }

  function measure() {
    const rect = root.getBoundingClientRect(), distance = rect.height - stage.offsetHeight;
    target = clamp(distance > 0 ? (HEADER - rect.top) / distance : 0, 0, 1) * LAST_STEP;
    // Always a whole step, so the cloth never rests between two pictures
    const step = target = Math.round(target);
    // On touch screens every swipe stops at the next step. Off at the last one, or the page could not be left.
    const pinned = rect.top <= HEADER + 1 && rect.bottom > stage.offsetHeight + HEADER + 1;
    document.documentElement.style.scrollSnapType = touch.matches && pinned && step < LAST_STEP ? 'y proximity' : '';
    if (stage.dataset.step !== String(step)) {
      stage.dataset.step = String(step);
      panGoalX = panGoalY = 0; drag = null;
      rail.forEach((b, i) => b.toggleAttribute('aria-current', i === step));
      panels.forEach((p, i) => { p.classList.toggle('open', i === step); p.classList.toggle('after', i > step); });
    }
    tip.classList.remove('shown');
  }

  /** Where the camera is at each step, and how visible each group is. */
  function camera(step: number): { x: number; y: number; s: number } & Record<Layer, number> {
    const small = Math.min(width, height);
    const all = { infant: 1, [CHILD]: 1, [ADULT]: 1, [ELDER]: 1 } as Record<Layer, number>;
    const only = (infant: number, child: number, adult: number, elder: number) => ({ infant, [CHILD]: child, [ADULT]: adult, [ELDER]: elder }) as Record<Layer, number>;
    const whole = { x: W / 2, y: H / 2, s: fit, ...all };
    return [
      { x: focusX, y: focusY + 0.06, s: small * 0.62, ...all },
      { x: focusX + 0.5, y: focusY + 0.6, s: clamp(small / 5.6, 78, 132), ...all },
      { x: focusX, y: 34, s: Math.max(width / 118, height / 118), ...only(1, 0.1, 0.07, 0.07) },
      { x: focusX, y: 48, s: Math.max(width / 170, height / 110), ...only(1, 1, 0.09, 0.09) },
      { x: focusX - 10, y: 128, s: Math.max(width / 200, height / 130), ...only(0.12, 0.12, 0.1, 1) },
      whole, whole,
    ][step];
  }

  function requestDraw() { if (!pending) pending = requestAnimationFrame(() => { pending = 0; draw(); }); }

  function draw() {
    if (!layers || !width) return;
    let moving = false;
    if (reduced.matches) { position = Math.round(target); highlight = highlightTarget; panX = panGoalX; panY = panGoalY; } else {
      const now = performance.now(), dt = Math.min(50, now - lastFrame); lastFrame = now;
      const ease = (ms: number) => 1 - Math.exp(-dt / ms);
      const k = drag ? 1 : ease(160); panX += (panGoalX - panX) * k; panY += (panGoalY - panY) * k;
      if (Math.abs(panGoalX - panX) + Math.abs(panGoalY - panY) > 0.01) moving = true;
      const dp = target - position; position += dp * ease(190); if (Math.abs(dp) < 0.002) position = target; else moving = true;
      const dh = highlightTarget - highlight; highlight += dh * ease(130); if (Math.abs(dh) < 0.004) highlight = highlightTarget; else moving = true;
    }
    const step = Math.min(LAST_STEP - 1, Math.floor(position));
    let u = clamp((position - step - 0.14) / 0.72, 0, 1); u = u * u * u * (u * (u * 6 - 15) + 10);
    const a = camera(step), b = camera(step + 1);
    const s = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * u);
    const v = Math.abs(Math.log(a.s / b.s)) > 0.02 ? (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s) : u;
    const searching = clamp((position - 5) * 2, 0, 1);
    const alpha = Object.fromEntries(LAYERS.map((l) => [l, (a[l] + (b[l] - a[l]) * u) * (1 - 0.9 * highlight * searching)])) as Record<Layer, number>;

    const g = canvas.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.fillStyle = LINEN; g.fillRect(0, 0, width, height); g.imageSmoothingQuality = 'high';
    const x0 = width / 2 - (a.x + (b.x - a.x) * v + panX) * s, y0 = height / 2 - (a.y + (b.y - a.y) * v + panY) * s;
    view = { x: x0, y: y0, s };
    if (s > 14) weave(g, x0, y0, s);

    if (s * dpr <= layerScale * 2.2) {
      for (const l of LAYERS) { g.globalAlpha = alpha[l]; g.drawImage(layers[l], x0, y0, W * s, H * s); }
    } else {
      const c0 = Math.max(0, Math.floor(-x0 / s)), c1 = Math.min(W, Math.ceil((width - x0) / s));
      const r0 = Math.max(0, Math.floor(-y0 / s)), r1 = Math.min(H, Math.ceil((height - y0) / s));
      const size = s * dpr > 200 ? 0 : s * dpr > 44 ? 1 : 2;
      for (let y = r0; y < r1; y++) for (let x = c0; x < c1; x++) {
        const cell = y * W + x, color = cells[cell] as Color | 0; if (!color) continue;
        const person = owner[cell];
        if (person === UNNAMED) { g.globalAlpha = alpha[ADULT]; g.fillStyle = HOLE; g.fillRect(x0 + (x + 0.35) * s, y0 + (y + 0.35) * s, s * 0.3, s * 0.3); continue; }
        g.globalAlpha = alpha[color === CHILD && ages[person] === 0 ? 'infant' : color];
        g.drawImage(sprites[color][size], x0 + x * s, y0 + y * s, s + 0.5, s + 0.5);
      }
      if (s > 56) {
        g.textAlign = 'center'; g.textBaseline = 'middle';
        const font = clamp(s * 0.1, 11, 30); g.font = `700 ${font}px ${getComputedStyle(stage).fontFamily}`;
        for (let y = r0; y < r1; y++) for (let x = c0; x < c1; x++) {
          const person = owner[y * W + x]; if (person < 0) continue;
          const name = lang === 'ar' ? givenArabic(person) : givenName(person), w = g.measureText(name).width + font * 1.1;
          const cx = x0 + (x + 0.5) * s, cy = y0 + (y + 0.93) * s;
          g.globalAlpha = Math.min(1, (s - 56) / 18); g.fillStyle = LINEN; g.fillRect(cx - w / 2, cy - font * 0.85, w, font * 1.7);
          g.fillStyle = '#111111'; g.fillText(name, cx, cy + font * 0.05);
        }
      }
    }
    if (matches.length && highlight > 0.01 && position > 5) {
      const count = matches.length, scale = count > 1500 ? 1.5 : count > 300 ? 2 : count > 60 ? 2.7 : 3.6;
      const size = Math.max(s * scale, count > 1500 ? 4 : 6);
      g.globalAlpha = highlight * searching;
      for (const person of matches) {
        const cell = place[person];
        g.drawImage(sprites[cells[cell] as Color][2], x0 + (cell % W + 0.5) * s - size / 2, y0 + (Math.floor(cell / W) + 0.5) * s - size / 2, size, size);
      }
    }
    g.globalAlpha = 1;
    if (moving) requestDraw();
  }

  /** Holes and threads of the bare fabric, visible up close. */
  function weave(g: CanvasRenderingContext2D, x0: number, y0: number, s: number) {
    const c0 = Math.floor(-x0 / s), c1 = Math.ceil((width - x0) / s), r0 = Math.floor(-y0 / s), r1 = Math.ceil((height - y0) / s);
    g.globalAlpha = Math.min(1, (s - 14) / 20); g.fillStyle = '#D3D3CE';
    const radius = clamp(s * 0.045, 0.8, 9);
    for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) { g.beginPath(); g.arc(x0 + x * s, y0 + y * s, radius, 0, 7); g.fill(); }
    if (s <= 60) return;
    g.globalAlpha = Math.min(0.55, (s - 60) / 300); g.strokeStyle = '#DEDED9'; g.lineWidth = Math.max(1, s * 0.008);
    g.beginPath();
    for (let x = c0 * 12; x <= c1 * 12; x++) { const px = x0 + x * s / 12; g.moveTo(px, 0); g.lineTo(px, height); }
    for (let y = r0 * 12; y <= r1 * 12; y++) { const py = y0 + y * s / 12; g.moveTo(0, py); g.lineTo(width, py); }
    g.stroke();
  }

  function showTip(e: PointerEvent) {
    if (!layers) return;
    const rect = canvas.getBoundingClientRect(), mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const x = Math.floor((mx - view.x) / view.s), y = Math.floor((my - view.y) / view.s);
    const only = highlightTarget ? matchSet : null, reach = Math.ceil((only ? 12 : 5) / view.s);
    let found = -1, distance = Infinity;
    for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
      const cx = x + dx, cy = y + dy; if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
      const cell = cy * W + cx, d = dx * dx + dy * dy;
      if (cells[cell] && d < distance && (!only || only.has(owner[cell]))) { distance = d; found = cell; }
    }
    if (found < 0) { tip.classList.remove('shown'); return; }
    const person = owner[found];
    if (person === UNNAMED) { tipName.textContent = config.cloth.unnamed; tipArabic.textContent = tipAge.textContent = ''; } else {
      const name = fullName(person);
      tipName.textContent = name.en; tipArabic.textContent = name.ar;
      tipAge.textContent = ages[person] ? config.cloth.aged.replace('{age}', String(ages[person])) : config.cloth.infant;
    }
    const left = clamp(mx - tip.offsetWidth / 2, 8, Math.max(8, width - tip.offsetWidth - 8)), above = my - tip.offsetHeight - 21;
    tip.style.transform = `translate(${left}px, ${above < 8 ? my + 21 : above}px)`;
    tip.classList.add('shown');
  }

  function search(text: string) {
    const arabic = /[\u0600-\u06ff]/.test(text), words = text.trim().split(/\s+/);
    let typed = words[0] ?? '';
    if (arabic && (/^(عبد|ابو|أبو)$/.test(words[0]) || words[1] === 'الدين')) typed = words.slice(0, 2).join(' ');
    const key = arabic ? simplifyArabic(typed) : simplify(typed);
    if (key.length < 2 || !people.length) { setResult(null); return; }
    let found: number[] = [], spellings: string[] = [];
    if (arabic) {
      if (!byArabicName) {
        byArabicName = new Map();
        for (let i = 0; i < people.length; i++) {
          const k = simplifyArabic(givenArabic(i));
          if (byArabicName.has(k)) byArabicName.get(k)!.push(i); else byArabicName.set(k, [i]);
        }
      }
      found = byArabicName.get(key) ?? [];
    } else {
      spellings = ((variants as Record<string, string[]>)[key] ?? bySimpleName.get(key) ?? []).filter((name) => byName.has(name));
      found = spellings.flatMap((name) => byName.get(name)!);
    }
    const name = typed.charAt(0).toLocaleUpperCase(lang) + typed.slice(1);
    setResult({ name, found, spellings });
  }

  function setResult(result: { name: string; found: number[]; spellings: string[] } | null) {
    const t = config.search, count = result?.found.length ?? 0;
    highlightTarget = count ? 1 : 0;
    if (count) { matches = result!.found; matchSet = new Set(matches); }
    headline.hidden = shareButton.hidden = !count;
    detail.hidden = !result;
    root.dispatchEvent(new CustomEvent('name-found', { bubbles: true, detail: count ? { name: result!.name, count: number(count, lang) } : null }));
    requestDraw();
    if (!result) return;
    if (!count) { detail.textContent = t.none.replace('{name}', result.name); return; }
    headline.textContent = (count === 1 ? t.resultOne : t.resultMany).replace('{name}', result.name).replace('{count}', number(count, lang));
    const children = matches.filter((i) => ages[i] < 18).length, youngest = Math.min(...matches.map((i) => ages[i]));
    const sentences = [];
    if (children) sentences.push(t.children.replace('{childCount}', number(children, lang) + (lang === 'tr' ? `’${turkishPossessive(children)}` : '')));
    sentences.push(youngest === 0 ? t.youngestInfant : t.youngest.replace('{age}', String(youngest)));
    const { spellings } = result;
    if (spellings.length > 1 || (spellings[0] && spellings[0].toLowerCase() !== result.name.toLowerCase())) sentences.push(t.spelling.replace('{spellings}', spellings.slice(0, 3).join(', ')));
    detail.textContent = sentences.join(' ');
  }

  function go(step: number) {
    window.scrollTo({ top: root.offsetTop - HEADER + (root.offsetHeight - stage.offsetHeight) * step / LAST_STEP, behavior: 'instant' });
  }

  // One wheel or trackpad gesture moves one step. Touch, keys and the scrollbar scroll as usual.
  let lastWheel = 0, steppedAt = -Infinity, stepped = false;
  root.addEventListener('wheel', (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const rect = root.getBoundingClientRect();
    if (rect.top > HEADER + 1 || rect.bottom < stage.offsetHeight + HEADER - 1) return;
    if (e.timeStamp - lastWheel > 150) stepped = false;
    lastWheel = e.timeStamp;
    const held = e.timeStamp - steppedAt < (stepped ? 900 : 350), down = e.deltaY > 0;
    if (!held && target === (down ? LAST_STEP : 0)) return;
    e.preventDefault();
    if (held) return;
    stepped = true; steppedAt = e.timeStamp;
    go(target + (down ? 1 : -1));
  }, { passive: false });
  rail.forEach((b, i) => b.addEventListener('click', () => go(i)));

  // From the second step on the cloth can be dragged
  canvas.addEventListener('pointerdown', (e) => {
    showTip(e);
    if (target < 1 || e.button) return;
    drag = { x: e.clientX, y: e.clientY, panX: panGoalX, panY: panGoalY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) { showTip(e); return; }
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4 && !stage.classList.contains('dragging')) return;
    stage.classList.add('dragging', 'dragged');
    const c = camera(target);
    panGoalX = clamp(c.x + drag.panX - (e.clientX - drag.x) / c.s, 0, W) - c.x;
    panGoalY = clamp(c.y + drag.panY - (e.clientY - drag.y) / c.s, 0, H) - c.y;
    tip.classList.remove('shown');
    requestDraw();
  });
  const drop = () => { drag = null; stage.classList.remove('dragging'); };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('pointerleave', () => tip.classList.remove('shown'));
  input.addEventListener('input', () => search(input.value));
  root.querySelector('[data-search]')!.addEventListener('submit', (e) => { e.preventDefault(); search(input.value); });
  root.querySelectorAll<HTMLElement>('[data-name]').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.name!; search(input.value); }));
  window.addEventListener('scroll', () => { measure(); requestDraw(); }, { passive: true });
  reduced.addEventListener('change', requestDraw);
  new ResizeObserver(() => { resize(); measure(); requestDraw(); }).observe(frame);
  measure();
  document.fonts?.ready.then(requestDraw);
  fetch(config.namesUrl).then((r) => r.json()).then(load).catch((error) => console.error('The list of names could not be loaded.', error));
}
