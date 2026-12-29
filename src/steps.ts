import { h } from './svg';

/** What a scene can do when a step shows or hides it. `setup` holds the step's data- attributes. */
export type Scene = { enter?(setup: DOMStringMap): void; leave?(): void };

/** Things a reader can make happen. A step waits for one with data-goal. */
export type Moment = 'full-moon' | 'far-side' | 'total-solar' | 'total-lunar';
export const announce = (moment: Moment) => document.dispatchEvent(new CustomEvent('moment', { detail: moment }));

/** Shows one step at a time beside its scene. The address keeps the step, so reload and browser back work. */
export function runSteps(scenes: Record<string, Scene>) {
  const steps = [...document.querySelectorAll<HTMLElement>('.steps > section')];
  const stages = [...document.querySelectorAll<HTMLElement>('.stage > .scene')];
  const back = document.querySelector<HTMLButtonElement>('#back')!;
  const next = document.querySelector<HTMLButtonElement>('#next')!;
  const panel = document.querySelector<HTMLElement>('.steps')!;
  const done = new Set<HTMLElement>();
  let current = -1;
  let furthest = 0;

  const go = (i: number) => {
    location.hash = steps[i].id;
  };

  const dots = steps.map((step, i) => {
    const dot = h('button', { type: 'button', 'aria-label': step.querySelector('h2')?.textContent ?? 'Title page' });
    dot.addEventListener('click', () => go(i));
    // The title page has no panel, so it needs no dot. Back still returns to it.
    if (!('full' in step.dataset)) document.querySelector('#dots')!.append(h('li', {}, dot));
    return dot;
  });

  steps.forEach((step, i) => {
    if (!step.dataset.goal || i === steps.length - 1) return;
    const skip = h('button', { type: 'button', class: 'skip' }, 'Skip');
    skip.addEventListener('click', () => go(i + 1));
    step.querySelector('.try')!.append(' ', skip);
  });

  /** The last step never locks, so there's always a way out. */
  const locked = () => !!steps[current].dataset.goal && !done.has(steps[current]) && current < steps.length - 1;

  function update() {
    steps[current].classList.toggle('is-done', done.has(steps[current]));
    // Not `disabled`: that would drop keyboard focus, and a click can point at what to do.
    next.setAttribute('aria-disabled', String(locked()));
    dots.forEach((dot, n) => (dot.disabled = n > furthest));
  }

  function forward() {
    if (locked()) {
      const hint = steps[current].querySelector('.try')!;
      hint.classList.remove('nudge');
      requestAnimationFrame(() => hint.classList.add('nudge'));
    } else if (current === steps.length - 1) {
      done.clear();
      go(0);
    } else {
      go(current + 1);
    }
  }

  document.addEventListener('moment', (ev) => {
    const step = steps[current];
    if (!step || step.dataset.goal !== (ev as CustomEvent<Moment>).detail || done.has(step)) return;
    done.add(step);
    update();
  });

  function show() {
    const i = Math.max(0, steps.findIndex((step) => `#${step.id}` === location.hash));
    if (i === current) return;
    const before = steps[current]?.dataset.scene;
    const step = steps[i];
    const name = step.dataset.scene!;
    if (before && before !== name) scenes[before].leave?.();
    current = i;
    furthest = Math.max(furthest, i);

    steps.forEach((el) => (el.hidden = el !== step));
    stages.forEach((el) => (el.hidden = el.dataset.name !== name));
    dots.forEach((dot, n) => (n === i ? dot.setAttribute('aria-current', 'step') : dot.removeAttribute('aria-current')));
    back.disabled = i === 0;
    next.textContent = i === steps.length - 1 ? 'Restart' : 'Next';
    document.body.classList.toggle('full', 'full' in step.dataset);
    panel.scrollTop = 0;
    update();
    scenes[name].enter?.(step.dataset);
  }

  back.addEventListener('click', () => go(Math.max(0, current - 1)));
  next.addEventListener('click', forward);
  window.addEventListener('hashchange', show);
  window.addEventListener('keydown', (ev) => {
    // The moon and the sliders use the arrow keys themselves.
    if (ev.altKey || ev.ctrlKey || ev.metaKey || (ev.target as Element).closest?.('.handle, input')) return;
    if (ev.key === 'ArrowRight' && current < steps.length - 1) forward();
    if (ev.key === 'ArrowLeft' && current > 0) go(current - 1);
  });
  show();
}
