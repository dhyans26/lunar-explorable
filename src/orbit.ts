import { elongationAt, orbitPosition, phaseName, wrap } from './moon';
import { art, artMask, draggable, h, s, set } from './svg';

const C = 240;
const R = 165;
const SECONDS_PER_ORBIT = 12;

/** Looking down on Earth with a draggable moon. Shared by the phases and spin scenes. */
export function createOrbit(opts: { start: number; shaded: boolean; onChange: (elongation: number) => void }) {
  let e = opts.start;
  let turns = 1;

  const moonArt = art('moon-top', 60);
  const moonMask = artMask('moon-top', 60);
  const moon = s('g', { tabindex: 0, role: 'slider', 'aria-label': "Moon's position around Earth", 'aria-valuemin': 0, 'aria-valuemax': 359 }, s('circle', { r: 64, class: 'hit' }), moonArt);
  const earth = s('g', { transform: `translate(${C} ${C})` }, art('earth-top', 96));
  if (opts.shaded) {
    // The sun is on the left, so the right half is dark, cut to the shape of each drawing.
    const night = (size: number, mask: string) => s('g', { mask }, s('rect', { y: -size, width: size, height: size * 2, class: 'shade' }));
    const earthMask = artMask('earth-top', 96);
    moon.append(moonMask.mask, night(60, moonMask.ref));
    earth.append(earthMask.mask, night(96, earthMask.ref));
  }

  const svg = s('svg', { viewBox: '0 0 480 480', class: 'orbit' }, s('circle', { cx: C, cy: C, r: R, class: 'orbit-line' }));
  if (opts.shaded) svg.append(art('sun', 150, 150, -10, C));
  svg.append(earth, moon);

  function render() {
    const p = orbitPosition(e, R);
    set(moon, { transform: `translate(${C + p.x} ${C + p.y})`, 'aria-valuenow': Math.round(e) % 360, 'aria-valuetext': phaseName(e) });
    // moon-top is drawn with the near side pointing right, so this keeps it aimed at Earth when turns = 1.
    for (const el of [moonArt, moonMask.shape]) set(el, { transform: `rotate(${-turns * e})` });
    opts.onChange(e);
  }
  const go = (next: number) => {
    e = wrap(next);
    render();
  };

  let frame = 0;
  const button = h('button', { type: 'button' });
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    button.textContent = 'Play orbit';
  }
  function play() {
    let last = performance.now();
    button.textContent = 'Pause orbit';
    const tick = (now: number) => {
      go(e + ((now - last) / 1000) * (360 / SECONDS_PER_ORBIT));
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  button.addEventListener('click', () => (frame ? stop() : play()));
  stop();

  moon.addEventListener('pointerdown', stop);
  draggable(svg, moon, () => { const p = orbitPosition(e, R); return { x: C + p.x, y: C + p.y }; }, (x, y) => go(elongationAt(x - C, y - C)));
  moon.addEventListener('keydown', (ev) => {
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[ev.key];
    if (!step) return;
    ev.preventDefault();
    stop();
    go(e + step);
  });

  return { svg, button, render, stop, moveTo: go, setTurns(n: number) { turns = n; render(); } };
}
