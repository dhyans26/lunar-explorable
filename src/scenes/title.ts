import { artUrl } from '../art';
import { shadedMoon } from '../shaded-moon';
import type { Scene } from '../steps';
import { h, s } from '../svg';

const SECONDS_PER_MONTH = 16;

/** The full-screen opening. The moon runs through its phases while you look at it. */
export function title(root: HTMLElement): Scene {
  const moon = shadedMoon(100);
  let phase = 60;
  let frame = 0;
  moon.setPhase(phase);

  const start = h('button', { type: 'button', class: 'start' }, 'Start');
  start.addEventListener('click', () => document.querySelector<HTMLButtonElement>('#next')!.click());

  root.append(
    h('img', { class: 'title-stars', src: artUrl('stars'), alt: '' }),
    h('img', { class: 'title-ground', src: artUrl('horizon'), alt: '' }),
    h('div', { class: 'title-front' },
      h('h1', {}, h('img', { src: artUrl('title'), alt: 'Why does the moon change shape?' })),
      h('div', { class: 'title-side' }, s('svg', { viewBox: '-101 -101 202 202', 'aria-hidden': 'true' }, moon.el), start),
    ),
  );

  return {
    enter() {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let last = performance.now();
      const tick = (now: number) => {
        phase += ((now - last) / 1000) * (360 / SECONDS_PER_MONTH);
        last = now;
        moon.setPhase(phase);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
    leave() {
      cancelAnimationFrame(frame);
    },
  };
}
