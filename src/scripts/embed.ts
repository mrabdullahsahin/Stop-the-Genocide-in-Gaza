import { copy } from './clipboard';

/** Lets people pick a piece and a language. The preview is the same code they copy. */
export function startEmbed(root: HTMLElement) {
  const codes: Record<string, Record<string, string>> = JSON.parse(root.querySelector('[data-codes]')!.textContent!);
  const preview = root.querySelector<HTMLElement>('[data-preview]')!;
  const code = root.querySelector<HTMLElement>('[data-code]')!;
  let lang = root.dataset.lang!, piece = 'cloth';

  const show = () => {
    const html = codes[lang][piece];
    code.textContent = html;
    preview.dataset.now = piece;
    // Same markup as the visitor's site, but served from here and kept inside the preview box.
    preview.innerHTML = html.replace(/src="https?:\/\/[^/"]+/, `src="${location.origin}`).replace('position:fixed', 'position:absolute');
    root.querySelectorAll('[data-embed-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-embed-lang') === lang)));
    root.querySelectorAll('[data-piece]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-piece') === piece)));
    root.querySelectorAll<HTMLElement>('[data-hint]').forEach((h) => { h.hidden = !h.dataset.hint!.split(' ').includes(piece); });
  };
  root.querySelectorAll('[data-embed-lang]').forEach((b) => b.addEventListener('click', () => { lang = b.getAttribute('data-embed-lang')!; show(); }));
  root.querySelectorAll('[data-piece]').forEach((b) => b.addEventListener('click', () => { piece = b.getAttribute('data-piece')!; show(); }));
  const button = root.querySelector<HTMLElement>('[data-copy-code]')!;
  button.addEventListener('click', () => copy(code.textContent!, button, root.dataset.copied!, root.dataset.failed!));

  // Load the preview only when someone gets near it.
  const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { observer.disconnect(); show(); } }, { rootMargin: '600px' });
  observer.observe(root);
}
