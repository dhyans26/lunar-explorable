import { LUNAR_LIMIT, REAL_TILT, SOLAR_LIMIT, yearOfPasses, type Pass } from '../moon';
import type { Scene } from '../steps';
import { art, h, label, s, set } from '../svg';

const EARTH = { x: 430, y: 120 };
const ORBIT = 335;
const PX_PER_DEG = 11;
const LEFT = 150;
const STEP = 53;

function row(kind: Pass['kind'], y: number, limit: number, title: string) {
  const g = s('g', { transform: `translate(0 ${y})` },
    s('rect', { x: LEFT - 20, y: -limit * PX_PER_DEG, width: STEP * 11.5 + 40, height: limit * 2 * PX_PER_DEG, rx: 6, class: `band ${kind}` }),
    label(title, 8, 6, 'start'),
  );
  const dots = Array.from({ length: 12 }, () => s('circle', { r: 9 }));
  g.append(...dots);
  return { g, dots };
}

/** Same styles as the dots in the chart, so the key always matches. */
const keyDot = (cls: string) => s('svg', { viewBox: '0 0 22 22', 'aria-hidden': 'true' }, s('circle', { cx: 11, cy: 11, r: 9, class: cls }));

export function tilt(root: HTMLElement): Scene {
  // Side view at the time of year when the tilt matters most. The angle is true; sizes and distances are not.
  const line = s('g', {},
    s('line', { x1: -ORBIT, x2: ORBIT, class: 'orbit-line' }),
    art('moon-near', 26, 26, -ORBIT),
    art('moon-near', 26, 26, ORBIT),
  );
  const side = s('g', {},
    art('sun', 120, 120, 0, EARTH.y),
    s('path', { d: `M${EARTH.x} ${EARTH.y - 24}L800 ${EARTH.y - 13}V${EARTH.y + 13}L${EARTH.x} ${EARTH.y + 24}Z`, class: 'umbra' }),
    s('g', { transform: `translate(${EARTH.x} ${EARTH.y})` }, line, art('earth-top', 56)),
    label('New moon', EARTH.x - ORBIT, 60),
    label('Full moon', 796, 60, 'end'),
  );
  const rows = { new: row('new', 275, SOLAR_LIMIT, 'New moons'), full: row('full', 440, LUNAR_LIMIT, 'Full moons') };
  const svg = s('svg', { viewBox: '0 0 800 510', role: 'img', 'aria-label': 'The tilted orbit from the side, and a year of new and full moons plotted by how far they miss' }, side, rows.new.g, rows.full.g);

  const slider = h('input', { type: 'range', min: 0, max: REAL_TILT, step: 0.1, value: REAL_TILT, id: 'tilt-slider' });
  const angle = h('output', { for: 'tilt-slider' });
  const count = h('strong', { 'aria-live': 'polite' });

  function render() {
    const t = Number(slider.value);
    angle.textContent = `${t.toFixed(1)}°`;
    set(line, { transform: `rotate(${t})` });
    const passes = yearOfPasses(t);
    for (const kind of ['new', 'full'] as const) {
      passes.filter((p) => p.kind === kind).forEach((p, i) =>
        set(rows[kind].dots[i], { cx: LEFT + p.month * STEP, cy: -p.height * PX_PER_DEG, class: p.eclipse ? 'pass hit-pass' : 'pass' }));
    }
    count.textContent = `${passes.filter((p) => p.eclipse).length} eclipses in 12 months`;
  }
  slider.addEventListener('input', render);

  root.append(
    h('div', { class: 'art tilt' }, svg),
    h('p', { class: 'note key' }, h('span', {}, keyDot('pass hit-pass'), 'Eclipse somewhere on Earth'), h('span', {}, keyDot('pass'), 'Missed, no eclipse')),
    h('div', { class: 'controls' }, h('label', { for: 'tilt-slider' }, 'Orbit tilt'), slider, angle, h('p', { class: 'readout' }, count)),
  );
  render();
  return {
    enter({ tilt: degrees }) {
      if (!degrees) return;
      slider.value = degrees;
      render();
    },
  };
}
