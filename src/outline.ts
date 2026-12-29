import { artUrl, type ArtName } from './art';
import { wrap } from './moon';

/** Middle and half-width of a drawing at each height. Everything runs from -1 to 1. */
export type Outline = { y: number; mid: number; half: number }[];

const ROWS = 64;
const SIZE = 1024;

/** Used until the drawing has loaded. */
export const roundOutline: Outline = Array.from({ length: ROWS + 1 }, (_, i) => {
  const y = (i / ROWS) * 2 - 1;
  return { y, mid: 0, half: Math.sqrt(1 - y * y) };
});

/** Traces a drawing's left and right edges from its transparency. */
export async function traceOutline(name: ArtName): Promise<Outline> {
  const img = new Image();
  img.src = artUrl(name);
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, SIZE, SIZE);
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const outline: Outline = [];
  for (let i = 0; i <= ROWS; i++) {
    const row = Math.min(SIZE - 1, Math.round((i / ROWS) * SIZE));
    let left = -1;
    let right = -1;
    for (let x = 0; x < SIZE; x++) {
      if (data[(row * SIZE + x) * 4 + 3] < 128) continue;
      if (left < 0) left = x;
      right = x + 1;
    }
    if (left >= 0) outline.push({ y: (row / SIZE) * 2 - 1, mid: (left + right) / SIZE - 1, half: (right - left) / SIZE });
  }
  if (outline.length < 2) return roundOutline;
  // Average neighbours so brush texture doesn't turn into jagged steps. The ends stay put.
  return outline.map((o, i) => {
    const near = outline.slice(Math.max(0, i - 1), i + 2);
    if (near.length < 3) return o;
    const avg = (key: 'mid' | 'half') => near.reduce((sum, n) => sum + n[key], 0) / 3;
    return { y: o.y, mid: avg('mid'), half: avg('half') };
  });
}

/**
 * SVG path for the unlit side, as seen from the northern hemisphere. The edge of the shadow bends
 * with the drawing's outline. It spills past the drawing, so mask it with the same art.
 */
export function shadowPath(elongation: number, r: number, outline: Outline): string {
  const e = wrap(elongation);
  const side = e <= 180 ? 1 : -1; // lit on the right while waxing
  // Slight overshoot so no bright sliver is left at new moon.
  const reach = side * Math.cos((e * Math.PI) / 180) * 1.03;
  const edge = outline.map((o) => ({ x: (o.mid + reach * o.half) * r, y: o.y * r }));
  const far = -side * 2 * r;
  const first = edge[0];
  const last = edge[edge.length - 1];
  const points = [{ x: far, y: -2 * r }, { x: first.x, y: -2 * r }, ...edge, { x: last.x, y: 2 * r }, { x: far, y: 2 * r }];
  return `M${points.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('L')}Z`;
}
