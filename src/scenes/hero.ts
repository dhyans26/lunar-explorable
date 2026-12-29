import { elongationOn, litFraction, phaseName } from '../moon';
import { shadedMoon } from '../shaded-moon';
import { s } from '../svg';

export function hero(root: HTMLElement, caption: HTMLElement) {
  const e = elongationOn(new Date());
  const moon = shadedMoon(100);
  moon.setPhase(e);
  root.append(s('svg', { viewBox: '-105 -105 210 210', 'aria-hidden': 'true' }, moon.el));
  caption.textContent = `Today it's a ${phaseName(e).toLowerCase().replace(/ moon$/, '')} moon, about ${Math.round(litFraction(e) * 100)}% lit.`;
}
