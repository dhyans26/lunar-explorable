import { litFraction, phaseName, shadowPath } from '../moon';
import { createOrbit } from '../orbit';
import { art, h, s, set } from '../svg';

export function phases(root: HTMLElement) {
  const shade = s('path', { class: 'shade' });
  const sky = s('svg', { viewBox: '0 0 480 480', class: 'sky', 'aria-hidden': 'true' },
    art('stars', 480, 480, 240, 240),
    s('g', { transform: 'translate(240 190)' }, art('moon-near', 220), shade),
    art('horizon', 480, 120, 240, 420),
  );
  const name = h('strong');
  const lit = h('span');
  const orbit = createOrbit({
    start: 50,
    shaded: true,
    onChange(e) {
      set(shade, { d: shadowPath(e, 110) });
      name.textContent = phaseName(e);
      lit.textContent = `${Math.round(litFraction(e) * 100)}% lit`;
    },
  });
  root.append(
    h('div', { class: 'pair' },
      h('figure', {}, orbit.svg, h('figcaption', {}, 'From above')),
      h('figure', {}, sky, h('figcaption', {}, 'From the ground')),
    ),
    h('div', { class: 'controls' }, orbit.button, h('p', { class: 'readout' }, name, lit)),
  );
  orbit.render();
}
