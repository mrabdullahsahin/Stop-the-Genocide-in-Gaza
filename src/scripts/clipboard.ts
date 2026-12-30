/** Copies text and shows the outcome on the button for a moment. */
export async function copy(text: string, button: HTMLElement, done: string, failed: string) {
  const label = button.dataset.label ?? (button.dataset.label = button.textContent ?? '');
  let message = done;
  try { await navigator.clipboard.writeText(text); } catch { message = failed; }
  button.textContent = message;
  window.setTimeout(() => { button.textContent = label; }, 2400);
}

/** Native share sheet on touch devices, clipboard elsewhere. */
export function share(text: string, url: string, button: HTMLElement, done: string, failed: string) {
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    navigator.share({ text, url }).catch(() => {});
    return;
  }
  void copy(`${text} ${url}`, button, done, failed);
}
