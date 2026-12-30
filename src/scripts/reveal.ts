/** Sews elements marked data-sew when they scroll into view. */
export function startReveal() {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-sew]').forEach((el) => {
    if (el.getBoundingClientRect().top <= window.innerHeight) return;
    el.classList.add('waiting');
    observer.observe(el);
  });
}

/** Remembers the language and follows the choice in the header. */
export function startLanguagePicker() {
  const select = document.querySelector<HTMLSelectElement>('[data-language]');
  select?.addEventListener('change', () => {
    try { localStorage.setItem('language', select.value); } catch { /* private mode */ }
    location.href = select.selectedOptions[0].dataset.href!;
  });
}
