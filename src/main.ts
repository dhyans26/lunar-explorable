import '@fontsource/andika/400.css';
import '@fontsource/andika/700.css';
import './style.css';
import { eclipse } from './scenes/eclipse';
import { hero } from './scenes/hero';
import { phases } from './scenes/phases';
import { spin } from './scenes/spin';
import { tilt } from './scenes/tilt';
import { runSteps } from './steps';

const stage = (name: string) => document.querySelector<HTMLElement>(`[data-name="${name}"]`)!;

runSteps({
  hero: hero(stage('hero'), document.getElementById('tonight')!),
  phases: phases(stage('phases')),
  spin: spin(stage('spin')),
  tilt: tilt(stage('tilt')),
  eclipse: eclipse(stage('eclipse')),
});
