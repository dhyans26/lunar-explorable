import { wrap } from '../moon';
import { createOrbit } from '../orbit';
import { announce, type Scene } from '../steps';
import { art, artMask, choices, h, s, set } from '../svg';

const R = 130;

export function spin(root: HTMLElement): Scene {
  let turns = 1;
  const { mask, ref } = artMask('moon-near', R * 2);
  // Near and far sides laid out edge to edge, sliding behind a moon-shaped window.
  const strip = s('g', {}, ...[-2, -1, 0, 1, 2].map((i) => art(i % 2 ? 'moon-far' : 'moon-near', R * 2, R * 2, i * R * 2)));
  const view = s('svg', { viewBox: '0 0 480 480', class: 'sky', 'aria-hidden': 'true' },
    art('stars', 480, 480, 240, 240),
    s('g', { transform: 'translate(240 240)' }, mask, s('g', { mask: ref }, s('rect', { x: -R, y: -R, width: R * 2, height: R * 2, class: 'moon-base' }), strip)),
  );
  const seen = h('strong');
  const orbit = createOrbit({
    start: 60,
    shaded: false,
    onChange(e) {
      const offset = wrap((turns - 1) * e + 180) - 180;
      set(strip, { transform: `translate(${(offset / 360) * R * 4} 0)` });
      const away = Math.abs(offset);
      if (away > 160) announce('far-side');
      seen.textContent = away < 45 ? 'Earth sees the near side' : away > 135 ? 'Earth sees the far side' : 'Earth sees some of both';
    },
  });
  const setTurns = (v: string) => {
    turns = Number(v);
    orbit.setTurns(turns);
  };
  const picker = choices('Spins per orbit', [['0', 'None'], ['1', 'One (real)'], ['2', 'Two']], '1', setTurns);
  root.append(
    h('div', { class: 'art' }, h('div', { class: 'pair' },
      h('figure', {}, orbit.svg, h('figcaption', {}, 'From above')),
      h('figure', {}, view, h('figcaption', {}, 'From Earth')),
    )),
    h('div', { class: 'controls' },
      picker,
      orbit.button,
      h('p', { class: 'readout' }, seen),
    ),
  );
  orbit.render();
  return {
    enter({ spins, moon }) {
      if (moon) orbit.moveTo(Number(moon));
      if (!spins) return;
      picker.querySelector<HTMLInputElement>(`input[value="${spins}"]`)!.checked = true;
      setTurns(spins);
    },
    leave: orbit.stop,
  };
}
