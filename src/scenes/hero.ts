import { elongationOn, litFraction, phaseName, shadowPath } from '../moon';
import { art, s } from '../svg';

export function hero(root: HTMLElement, caption: HTMLElement) {
  const e = elongationOn(new Date());
  root.append(
    s('svg', { viewBox: '-105 -105 210 210', 'aria-hidden': 'true' }, art('moon-near', 200), s('path', { d: shadowPath(e, 100), class: 'shade' })),
  );
  caption.textContent = `Today it's a ${phaseName(e).toLowerCase().replace(/ moon$/, '')} moon, about ${Math.round(litFraction(e) * 100)}% lit.`;
}
