import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampMarqueeSkew,
  computeActiveSection,
  computeFieldDisplacement,
  computeMagneticOffset,
  computeScrambleStep,
  computeScrollNavVisibility,
  computeTiltTransform,
} from './motionMath';

test('computeMagneticOffset pulls toward cursor and clamps to maxOffset', () => {
  const rect = { left: 100, top: 100, width: 100, height: 40 };
  const center = computeMagneticOffset(150, 120, rect, 0.3, 10);
  assert.deepEqual(center, { x: 0, y: 0 });

  const far = computeMagneticOffset(300, 50, rect, 0.3, 10);
  assert.equal(far.x, 10);
  assert.equal(far.y, -10);
});

test('computeTiltTransform computes bounded rotation and glare percentages', () => {
  const rect = { left: 0, top: 0, width: 200, height: 100 };
  const center = computeTiltTransform(100, 50, rect, 6);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });

  const topRight = computeTiltTransform(200, 0, rect, 6);
  assert.equal(topRight.rotateX, 6);
  assert.equal(topRight.rotateY, 6);
  assert.equal(topRight.glareX, 100);
  assert.equal(topRight.glareY, 0);
});

test('computeFieldDisplacement bends dots gently away from cursor within radius only', () => {
  const outside = computeFieldDisplacement(300, 300, 0, 0, 150, 18);
  assert.deepEqual(outside, { x: 0, y: 0 });

  const rightOfPointer = computeFieldDisplacement(50, 0, 0, 0, 150, 18);
  assert.ok(rightOfPointer.x > 0 && rightOfPointer.x < 18);
  assert.equal(rightOfPointer.y, 0);
});

test('computeScrambleStep preserves length, spaces, and resolves cleanly at progress 1', () => {
  const mid = computeScrambleStep('Projects', 0.5, 2);
  assert.equal(mid.length, 'Projects'.length);
  assert.equal(mid.slice(0, 4), 'Proj');

  const done = computeScrambleStep('Projects', 1, 2);
  assert.equal(done, 'Projects');
});

test('computeScrollNavVisibility hides on downward scroll past threshold and shows on upward scroll', () => {
  assert.equal(computeScrollNavVisibility(60, 20, false), false);
  assert.equal(computeScrollNavVisibility(220, 180, false), true);
  assert.equal(computeScrollNavVisibility(190, 220, true), false);
  // Small jitter below minDelta keeps previous state
  assert.equal(computeScrollNavVisibility(222, 220, true), true);
});

test('computeActiveSection picks the last section whose top crossed anchorOffset', () => {
  const sections = [
    { id: 'about', top: -400, bottom: 50 },
    { id: 'projects', top: 60, bottom: 700 },
    { id: 'certificates', top: 720, bottom: 1300 },
  ];
  assert.equal(computeActiveSection(sections, 140), 'projects');
});

test('clampMarqueeSkew keeps skew subtle within bounds', () => {
  assert.equal(clampMarqueeSkew(10000, 5), 5);
  assert.equal(clampMarqueeSkew(-10000, 5), -5);
  assert.equal(clampMarqueeSkew(0, 5), 0);
});
