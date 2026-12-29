import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coveredFraction, elongationAt, elongationOn, litFraction, orbitPosition, phaseName, yearOfPasses } from './moon.ts';

test('phases follow the angle from the sun', () => {
  assert.equal(phaseName(0), 'New moon');
  assert.equal(phaseName(359), 'New moon');
  assert.equal(phaseName(45), 'Waxing crescent');
  assert.equal(phaseName(180), 'Full moon');
  assert.equal(phaseName(300), 'Waning crescent');
  assert.ok(Math.abs(litFraction(90) - 0.5) < 1e-9);
});

test('known full and new moons land close', () => {
  // Total solar eclipse of 2024-04-08 and total lunar eclipse of 2025-03-14.
  const off = (d: string, target: number) => Math.abs(((elongationOn(new Date(d)) - target + 540) % 360) - 180);
  assert.ok(off('2024-04-08T18:21Z', 0) < 9);
  assert.ok(off('2025-03-14T06:55Z', 180) < 9);
});

test('orbit position and angle are inverses', () => {
  for (const e of [0, 30, 90, 200, 359]) {
    const { x, y } = orbitPosition(e, 100);
    assert.ok(Math.abs(elongationAt(x, y) - e) < 1e-6);
  }
});

test('a flat orbit eclipses at every pass, the real one only in two seasons', () => {
  assert.ok(yearOfPasses(0).every((p) => p.eclipse));
  const count = yearOfPasses(5.1).filter((p) => p.eclipse).length;
  assert.ok(count >= 4 && count <= 7, `got ${count}`);
});

test('disc coverage', () => {
  assert.equal(coveredFraction(10, 11, 0), 1);
  assert.equal(coveredFraction(10, 10, 20), 0);
  assert.ok(Math.abs(coveredFraction(10, 10, 8.079455) - 0.5) < 1e-3);
});
