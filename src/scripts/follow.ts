/** Marks the event in the middle of the window, shows its year in large and sews the line up to it. */
export function startFollow(root: HTMLElement) {
  const events = [...root.querySelectorAll<HTMLElement>('[data-event]')];
  const years = [...root.querySelectorAll<HTMLElement>('[data-year]')];
  const large = root.querySelector<HTMLElement>('[data-large]')!;
  let current = -1;
  const follow = () => {
    const now = Math.max(0, events.filter((e) => e.getBoundingClientRect().top < window.innerHeight * 0.5).length - 1);
    if (now === current) return;
    current = now;
    const year = Number(events[now].dataset.event);
    events.forEach((e, i) => e.classList.toggle('dim', i !== now));
    large.textContent = String(year);
    years.forEach((y) => { const value = Number(y.dataset.year); y.classList.toggle('past', value <= year); y.classList.toggle('now', value === year); });
  };
  window.addEventListener('scroll', follow, { passive: true });
  follow();
}
