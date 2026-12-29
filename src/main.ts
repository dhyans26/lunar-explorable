import '@fontsource/andika/400.css';
import '@fontsource/andika/700.css';
import './style.css';
import { eclipse } from './scenes/eclipse';
import { hero } from './scenes/hero';
import { phases } from './scenes/phases';
import { spin } from './scenes/spin';
import { tilt } from './scenes/tilt';

const el = (id: string) => document.getElementById(id)!;

hero(el('hero-moon'), el('tonight'));
phases(el('phases'));
spin(el('spin'));
tilt(el('tilt'));
eclipse(el('eclipse'));
