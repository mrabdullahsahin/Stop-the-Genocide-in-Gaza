/** Three states of the map. Plays once from before the war to today when it first scrolls into view. */
export function startMap(root: HTMLElement) {
  const buttons = [...root.querySelectorAll<HTMLElement>('[data-set]')];
  const texts = [...root.querySelectorAll<HTMLElement>('[data-show]')];
  let timers: number[] = [];
  let observer: IntersectionObserver | undefined;

  const show = (period: number) => {
    root.dataset.period = String(period);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === period)));
    texts.forEach((t, i) => { t.hidden = i !== period; });
  };
  const stop = () => { timers.forEach(clearTimeout); timers = []; observer?.disconnect(); };
  buttons.forEach((b, i) => b.addEventListener('click', () => { stop(); show(i); }));

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (root.getBoundingClientRect().top <= window.innerHeight) return;
  show(0);
  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    stop();
    timers = [window.setTimeout(() => show(1), 900), window.setTimeout(() => show(2), 2300)];
  }, { threshold: 0.3 });
  observer.observe(root);
}
