import { litFraction, phaseName } from '../moon';
import { createOrbit } from '../orbit';
import { shadedMoon } from '../shaded-moon';
import { announce, type Scene } from '../steps';
import { art, h, s } from '../svg';

export function phases(root: HTMLElement): Scene {
  const moon = shadedMoon(110);
  const sky = s('svg', { viewBox: '0 0 480 480', class: 'sky', 'aria-hidden': 'true' },
    art('stars', 480, 480, 240, 222), // nudged up so no star sits on anyone's head
    s('g', { transform: 'translate(240 190)' }, moon.el),
    art('horizon', 480, 120, 240, 420),
  );
  const name = h('strong');
  const lit = h('span');
  const orbit = createOrbit({
    start: 50,
    shaded: true,
    onChange(e) {
      moon.setPhase(e);
      name.textContent = phaseName(e);
      if (phaseName(e) === 'Full moon') announce('full-moon');
      lit.textContent = `${Math.round(litFraction(e) * 100)}% lit`;
    },
  });
  root.append(
    h('div', { class: 'art' }, h('div', { class: 'pair' },
      h('figure', {}, orbit.svg, h('figcaption', {}, 'From above')),
      h('figure', {}, sky, h('figcaption', {}, 'From the ground')),
    )),
    h('div', { class: 'controls' }, orbit.button, h('p', { class: 'readout' }, name, lit)),
  );
  orbit.render();
  return {
    enter({ moon: at }) {
      if (at) orbit.moveTo(Number(at));
    },
    leave: orbit.stop,
  };
}
