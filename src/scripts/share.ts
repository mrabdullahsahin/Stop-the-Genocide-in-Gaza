import { share } from './clipboard';

/** Keeps the share text in step with the name searched in the cloth. */
export function startShare(root: HTMLElement) {
  const { url, text: total, nameText, copied, failed } = root.dataset as Record<string, string>;
  let text = total;
  document.addEventListener('name-found', (e) => {
    const found = (e as CustomEvent<{ name: string; count: string } | null>).detail;
    text = found ? nameText.replace('{name}', found.name).replace('{count}', found.count) : total;
    root.querySelectorAll<HTMLAnchorElement>('[data-template]').forEach((a) => {
      a.href = a.dataset.template!.replace('{text}', encodeURIComponent(text)).replace('{url}', encodeURIComponent(url));
    });
  });
  const button = root.querySelector<HTMLElement>('[data-copy]')!;
  button.addEventListener('click', () => share(text, url, button, copied, failed));
  const nameButton = document.querySelector<HTMLElement>('[data-share-name]');
  nameButton?.addEventListener('click', () => share(text, url, nameButton, copied, failed));
}
