import { artUrl } from '../art';
import { h, s } from '../svg';

/** The full-screen night scene shared by the opening and closing: words on the left, moon on the right. */
export function nightScene(root: HTMLElement, words: HTMLElement[], moon: SVGElement, buttons: HTMLElement[]) {
  root.classList.add('night-scene');
  root.append(
    h('img', { class: 'night-stars', src: artUrl('stars'), alt: '' }),
    h('img', { class: 'night-ground', src: artUrl('horizon'), alt: '' }),
    h('div', { class: 'night-front' },
      h('div', { class: 'night-words' }, ...words),
      h('div', { class: 'night-side' }, s('svg', { viewBox: '-101 -101 202 202', 'aria-hidden': 'true' }, moon), h('div', { class: 'night-buttons' }, ...buttons)),
    ),
  );
}

/** A button that does the same as one in the side panel, which is hidden on these pages. */
export function panelButton(text: string, id: 'next' | 'back', cls: string) {
  const button = h('button', { type: 'button', class: cls }, text);
  button.addEventListener('click', () => document.getElementById(id)!.click());
  return button;
}
