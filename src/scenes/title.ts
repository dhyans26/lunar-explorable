import { artUrl } from '../art';
import { shadedMoon } from '../shaded-moon';
import type { Scene } from '../steps';
import { h } from '../svg';
import { nightScene, panelButton } from './night';

const SECONDS_PER_MONTH = 16;

/** The full-screen opening. The moon runs through its phases while you look at it. */
export function title(root: HTMLElement): Scene {
  const moon = shadedMoon(100);
  let phase = 60;
  let frame = 0;
  moon.setPhase(phase);

  const words = h('h1', {}, h('img', { src: artUrl('title'), alt: 'Why does the moon change shape?' }));
  nightScene(root, [words], moon.el, [panelButton('Start', 'next', 'start')]);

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
