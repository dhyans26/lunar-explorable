import { artUrl, type ArtName } from './art';

type Attrs = Record<string, string | number>;

export function set(el: Element, attrs: Attrs) {
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
}

export function s<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Element[]): SVGElementTagNameMap[K] {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  set(el, attrs);
  el.append(...children);
  return el;
}

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  set(el, attrs);
  el.append(...children);
  return el;
}

/** A drawing centred on x,y. */
export const art = (name: ArtName, w: number, hgt = w, x = 0, y = 0) =>
  s('image', { href: artUrl(name), x: x - w / 2, y: y - hgt / 2, width: w, height: hgt });

export function label(text: string, x: number, y: number, anchor = 'middle') {
  const t = s('text', { x, y, 'text-anchor': anchor });
  t.textContent = text;
  return t;
}

let ids = 0;
export const uid = (prefix: string) => `${prefix}-${++ids}`;

/** A mask in the shape of a drawing, centred on 0,0. */
export function artMask(name: ArtName, size: number) {
  const id = uid('mask');
  const box = { x: -size, y: -size, width: size * 2, height: size * 2 }; // roomy, so the art can rotate
  const shape = art(name, size);
  return { shape, mask: s('mask', { id, class: 'art-mask', maskUnits: 'userSpaceOnUse', ...box }, shape), ref: `url(#${id})` };
}

/** Calls onMove with SVG coordinates while the handle is dragged. The grab offset is kept, so it never jumps. */
export function draggable(svg: SVGSVGElement, handle: SVGElement, current: () => { x: number; y: number }, onMove: (x: number, y: number) => void) {
  let grab: { x: number; y: number } | null = null;
  const point = (ev: PointerEvent) => new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
  handle.classList.add('handle');
  handle.addEventListener('pointerdown', (ev) => {
    const p = point(ev);
    const c = current();
    grab = { x: p.x - c.x, y: p.y - c.y };
    handle.setPointerCapture(ev.pointerId);
  });
  handle.addEventListener('pointermove', (ev) => {
    if (!grab) return;
    const p = point(ev);
    onMove(p.x - grab.x, p.y - grab.y);
  });
  const end = () => (grab = null);
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
}

/** A row of mutually exclusive options. */
export function choices<T extends string>(legend: string, options: [T, string][], initial: T, onChange: (value: T) => void) {
  const name = uid('choice');
  const field = h('fieldset', { class: 'choices' }, h('legend', {}, legend));
  for (const [value, text] of options) {
    const input = h('input', { type: 'radio', name, value });
    input.checked = value === initial;
    input.addEventListener('change', () => onChange(value));
    field.append(h('label', {}, input, h('span', {}, text)));
  }
  return field;
}
