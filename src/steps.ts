import { h } from './svg';

/** What a scene can do when a step shows or hides it. `setup` holds the step's data- attributes. */
export type Scene = { enter?(setup: DOMStringMap): void; leave?(): void };

/** Shows one step at a time beside its scene. The address keeps the step, so reload and browser back work. */
export function runSteps(scenes: Record<string, Scene>) {
  const steps = [...document.querySelectorAll<HTMLElement>('.steps > section')];
  const stages = [...document.querySelectorAll<HTMLElement>('.stage > .scene')];
  const back = document.querySelector<HTMLButtonElement>('#back')!;
  const next = document.querySelector<HTMLButtonElement>('#next')!;
  const panel = document.querySelector<HTMLElement>('.steps')!;
  let current = -1;

  const go = (i: number) => {
    location.hash = steps[i].id;
  };

  const dots = steps.map((step, i) => {
    const dot = h('button', { type: 'button', 'aria-label': step.querySelector('h1, h2')!.textContent! });
    dot.addEventListener('click', () => go(i));
    document.querySelector('#dots')!.append(h('li', {}, dot));
    return dot;
  });

  function show() {
    const i = Math.max(0, steps.findIndex((step) => `#${step.id}` === location.hash));
    if (i === current) return;
    const before = steps[current]?.dataset.scene;
    const step = steps[i];
    const name = step.dataset.scene!;
    if (before && before !== name) scenes[before].leave?.();
    current = i;

    steps.forEach((el) => (el.hidden = el !== step));
    stages.forEach((el) => (el.hidden = el.dataset.name !== name));
    dots.forEach((dot, n) => (n === i ? dot.setAttribute('aria-current', 'step') : dot.removeAttribute('aria-current')));
    back.disabled = i === 0;
    next.textContent = i === 0 ? 'Start' : i === steps.length - 1 ? 'Restart' : 'Next';
    panel.scrollTop = 0;
    scenes[name].enter?.(step.dataset);
  }

  back.addEventListener('click', () => go(Math.max(0, current - 1)));
  next.addEventListener('click', () => go((current + 1) % steps.length));
  window.addEventListener('hashchange', show);
  window.addEventListener('keydown', (ev) => {
    // The moon and the sliders use the arrow keys themselves.
    if (ev.altKey || ev.ctrlKey || ev.metaKey || (ev.target as Element).closest?.('.handle, input')) return;
    if (ev.key === 'ArrowRight' && current < steps.length - 1) go(current + 1);
    if (ev.key === 'ArrowLeft' && current > 0) go(current - 1);
  });
  show();
}
