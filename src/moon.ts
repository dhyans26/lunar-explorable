/**
 * All the astronomy, with no drawing.
 * "Elongation" is the moon's angle from the sun, in degrees: 0 new, 90 first quarter, 180 full, 270 last quarter.
 */
export const SYNODIC_MONTH = 29.530588;
export const REAL_TILT = 5.1;
/** Degrees the sun moves relative to the moon's orbit crossing points, per synodic month. */
const NODE_STEP = 30.67;
/** Average distance from the sun-Earth line, in degrees, within which an eclipse happens somewhere on Earth. */
export const SOLAR_LIMIT = 1.5;
/** Same, for the moon touching the dark part of Earth's shadow. */
export const LUNAR_LIMIT = 0.95;

const rad = (deg: number) => (deg * Math.PI) / 180;
export const wrap = (deg: number) => ((deg % 360) + 360) % 360;

export const litFraction = (e: number) => (1 - Math.cos(rad(e))) / 2;

export function phaseName(elongation: number): string {
  const e = wrap(elongation);
  const near = (target: number) => Math.abs(wrap(e - target + 180) - 180) <= 7;
  if (near(0)) return 'New moon';
  if (near(90)) return 'First quarter';
  if (near(180)) return 'Full moon';
  if (near(270)) return 'Last quarter';
  if (e < 90) return 'Waxing crescent';
  if (e < 180) return 'Waxing gibbous';
  if (e < 270) return 'Waning gibbous';
  return 'Waning crescent';
}

/** Mean-motion estimate: good to well under a day, not almanac accuracy. */
export function elongationOn(date: Date): number {
  const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86_400_000;
  return wrap((days / SYNODIC_MONTH) * 360);
}

/** SVG path for the unlit part of a moon centred on 0,0, as seen from the northern hemisphere. */
export function shadowPath(elongation: number, r: number): string {
  const e = wrap(elongation);
  const waxing = e <= 180;
  const crescent = Math.cos(rad(e)) > 0;
  const rx = r * Math.abs(Math.cos(rad(e)));
  const limb = waxing ? 0 : 1;
  const terminator = waxing === crescent ? 0 : 1;
  return `M0 ${-r}A${r} ${r} 0 0 ${limb} 0 ${r}A${rx} ${r} 0 0 ${terminator} 0 ${-r}Z`;
}

/** Orbit seen from above the north pole, sun to the left. SVG y points down. */
export const orbitPosition = (e: number, r: number) => ({ x: -Math.cos(rad(e)) * r, y: Math.sin(rad(e)) * r });
export const elongationAt = (x: number, y: number) => wrap((Math.atan2(y, -x) * 180) / Math.PI);

export type Pass = { month: number; kind: 'new' | 'full'; height: number; eclipse: boolean };

/** Height of the moon above the sun-Earth line, in degrees, at each new and full moon. */
export function yearOfPasses(tilt: number, months = 12, start = -20): Pass[] {
  return Array.from({ length: months * 2 }, (_, i) => {
    const kind = i % 2 ? 'full' : 'new';
    const angle = start + (NODE_STEP * i) / 2 + (kind === 'full' ? 180 : 0);
    const height = tilt * Math.sin(rad(angle));
    const limit = kind === 'new' ? SOLAR_LIMIT : LUNAR_LIMIT;
    return { month: i / 2, kind, height, eclipse: Math.abs(height) < limit };
  });
}

/** Fraction of circle A's area covered by circle B, with centres d apart. */
export function coveredFraction(rA: number, rB: number, d: number): number {
  if (d >= rA + rB) return 0;
  if (d <= Math.abs(rA - rB)) return rB >= rA ? 1 : (rB / rA) ** 2;
  const a = Math.acos((d * d + rA * rA - rB * rB) / (2 * d * rA));
  const b = Math.acos((d * d + rB * rB - rA * rA) / (2 * d * rB));
  const lens = rA * rA * (a - Math.sin(2 * a) / 2) + rB * rB * (b - Math.sin(2 * b) / 2);
  return lens / (Math.PI * rA * rA);
}
