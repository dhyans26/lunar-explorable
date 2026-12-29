import { roundOutline, shadowPath, traceOutline } from './outline';
import { art, artMask, s, set } from './svg';

/** The near side with its phase drawn on, centred on 0,0. */
export function shadedMoon(r: number) {
  let outline = roundOutline;
  let e = 0;
  const { mask, ref } = artMask('moon-near', r * 2);
  const shade = s('path', { class: 'shade' });
  const el = s('g', {}, mask, art('moon-near', r * 2), s('g', { mask: ref }, shade));
  const setPhase = (elongation: number) => {
    e = elongation;
    set(shade, { d: shadowPath(e, r, outline) });
  };
  traceOutline('moon-near').then((traced) => {
    outline = traced;
    setPhase(e);
  });
  return { el, setPhase };
}
