import { artUrl } from '../art';
import { elongationOn, litFraction, phaseName } from '../moon';
import { shadedMoon } from '../shaded-moon';
import type { Scene } from '../steps';
import { h } from '../svg';
import { nightScene, panelButton } from './night';

const PROFILE = 'https://github.com/dhyans26';
const REPO = `${PROFILE}/lunar-explorable`;
const WORDS = 'Now go outside and look up!';

/** The closing. Shows tonight's real moon. Uses src/art/ending.png for the big words once it exists. */
export function ending(root: HTMLElement): Scene {
  const e = elongationOn(new Date());
  const lit = Math.round(litFraction(e) * 100);
  const moon = shadedMoon(100);
  moon.setPhase(e);

  const drawn = artUrl('ending');
  const heading = drawn ? h('h2', {}, h('img', { src: drawn, alt: WORDS })) : h('h2', { class: 'typed' }, WORDS);
  const tonight = phaseName(e) === 'New moon'
    ? "Tonight the moon is new, so you probably won't find it. And now you know why."
    : `Tonight's moon is ${phaseName(e) === 'Full moon' ? 'full' : `a ${phaseName(e).toLowerCase()}`}, about ${lit}% lit. And now you know why.`;

  const link = (text: string, href: string) => h('a', { href, target: '_blank', rel: 'noopener' }, text);
  const credits = h('p', { class: 'credits' }, 'Created by ', link('dhyan', PROFILE), "! Liked it? It's ", link('open source on GitHub', REPO), ', feel free to give it a star :)');

  nightScene(root, [heading, h('p', {}, tonight), credits], moon.el, [panelButton('Back', 'back', 'quiet'), panelButton('Start again', 'next', 'start')]);
  return {};
}
