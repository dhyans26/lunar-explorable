import { coveredFraction } from '../moon';
import { announce, type Scene } from '../steps';
import { art, artMask, draggable, h, s, set } from '../svg';

const W = 800;
const H = 500;
/** Where everything lines up. The sun sits higher to leave room for the people watching. */
const MIDS = { solar: { x: W / 2, y: 190 }, lunar: { x: W / 2, y: H / 2 } };
const START = { x: 620, y: 130 };

const SUN_R = 70;
const SOLAR_MOON_R = 76; // a touch bigger than the sun, so it covers the bumps in the drawing too
const LUNAR_MOON_R = 48;
const UMBRA_R = 130; // Earth's shadow is about 2.7 moons wide out there

type Mode = 'solar' | 'lunar';

export function eclipse(root: HTMLElement): Scene {
  let mode: Mode = 'solar';
  let pos = { ...START };

  const corona = art('corona', 480, 480, MIDS.solar.x, MIDS.solar.y);
  const dark = s('rect', { width: W, height: H, class: 'night' });
  const sun = art('sun', SUN_R * 2 * 1.5, SUN_R * 2 * 1.5, MIDS.solar.x, MIDS.solar.y);
  const solarSky = s('g', {}, s('rect', { width: W, height: H, class: 'day' }), dark, corona, sun);
  const watchers = art('horizon', W, W / 4, W / 2, H - W / 8);
  watchers.classList.add('watchers');
  const lunarSky = s('g', {}, s('rect', { width: W, height: H, class: 'night' }), art('stars', W, W, MIDS.lunar.x, MIDS.lunar.y), s('circle', { cx: MIDS.lunar.x, cy: MIDS.lunar.y, r: UMBRA_R, class: 'umbra-outline' }));

  const { mask, ref } = artMask('moon-near', LUNAR_MOON_R * 2);
  const umbra = s('circle', { r: UMBRA_R, class: 'umbra-on-moon' });
  const copper = s('rect', { x: -LUNAR_MOON_R, y: -LUNAR_MOON_R, width: LUNAR_MOON_R * 2, height: LUNAR_MOON_R * 2, mask: ref, class: 'copper' });
  const silhouette = s('circle', { r: SOLAR_MOON_R, class: 'silhouette' });
  const fullMoon = s('g', {},
    mask,
    art('moon-near', LUNAR_MOON_R * 2),
    s('g', { mask: ref }, umbra),
    copper,
  );
  const moon = s('g', { tabindex: 0, role: 'slider', 'aria-label': 'Moon. Use the arrow keys to move it', 'aria-valuemin': 0, 'aria-valuemax': 100 }, silhouette, fullMoon);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'sky wide' }, solarSky, lunarSky, moon, watchers);
  const status = h('strong');

  function render() {
    const solar = mode === 'solar';
    const mid = MIDS[mode];
    const d = Math.hypot(pos.x - mid.x, pos.y - mid.y);
    const covered = solar ? coveredFraction(SUN_R, SOLAR_MOON_R, d) : coveredFraction(LUNAR_MOON_R, UMBRA_R, d);
    const total = covered === 1;

    solarSky.style.display = watchers.style.display = silhouette.style.display = solar ? '' : 'none';
    lunarSky.style.display = fullMoon.style.display = solar ? 'none' : '';
    // Daylight barely fades until the sun is almost gone, then drops fast.
    const night = total ? 0.92 : covered ** 8 * 0.6;
    set(dark, { opacity: night });
    watchers.style.filter = `brightness(${1 - night * 0.6})`;
    set(corona, { opacity: total ? 1 : 0 });
    set(sun, { opacity: total ? 0 : 1 }); // hides the drawn rays, which stick out past the moon
    silhouette.classList.toggle('total', total);
    set(umbra, { cx: mid.x - pos.x, cy: mid.y - pos.y });
    umbra.style.display = total ? 'none' : '';
    set(copper, { opacity: total ? 1 : 0 });

    if (total) announce(solar ? 'total-solar' : 'total-lunar');

    const pct = Math.floor(covered * 100);
    const what = solar ? 'solar eclipse' : 'lunar eclipse';
    status.textContent = total ? `Total ${what}` : covered > 0 ? `Partial ${what}, ${pct}% covered` : 'No eclipse';
    set(moon, { transform: `translate(${pos.x} ${pos.y})`, 'aria-valuenow': pct, 'aria-valuetext': status.textContent });
  }
  const move = (x: number, y: number) => {
    pos = { x: Math.min(W, Math.max(0, x)), y: Math.min(H, Math.max(0, y)) };
    render();
  };

  draggable(svg, moon, () => pos, move);
  moon.addEventListener('keydown', (ev) => {
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[ev.key];
    if (!step) return;
    ev.preventDefault();
    move(pos.x + step[0], pos.y + step[1]);
  });

  root.append(
    h('div', { class: 'art' }, svg),
    h('div', { class: 'controls' }, h('p', { class: 'readout' }, status)),
  );
  render();
  return {
    enter({ eclipse: kind }) {
      mode = kind as Mode;
      pos = { ...START };
      render();
    },
  };
}
