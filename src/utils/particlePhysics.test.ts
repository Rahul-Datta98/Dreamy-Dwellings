import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildParticleFrames,
  buildThumbnailFrames,
  generateParticleSeeds,
  quadBezier,
} from './particlePhysics.ts';

describe('particlePhysics', () => {
  it('evaluates quadratic Bezier endpoints accurately', () => {
    const p0 = { x: 100, y: 400 };
    const p1 = { x: 400, y: 50 };
    const p2 = { x: 1200, y: 60 };

    const start = quadBezier(p0, p1, p2, 0);
    const end = quadBezier(p0, p1, p2, 1);

    assert.equal(start.x, p0.x);
    assert.equal(start.y, p0.y);
    assert.equal(end.x, p2.x);
    assert.equal(end.y, p2.y);
  });

  it('generates requested number of seeds with valid durations and sizes', () => {
    const seeds = generateParticleSeeds(14);
    assert.equal(seeds.length, 14);
    for (const s of seeds) {
      assert.ok(s.size >= 4 && s.size <= 12);
      assert.ok(s.duration >= 600);
      assert.ok(s.delay >= 0);
    }
  });

  it('builds particle keyframes ending precisely at target delta', () => {
    const start = { x: 200, y: 500 };
    const target = { x: 1320, y: 52 };
    const seed = generateParticleSeeds(1)[0];
    const frames = buildParticleFrames(start, target, seed, 10);

    assert.equal(frames.length, 11);
    assert.equal(frames[0].offset, 0);
    assert.equal(frames[frames.length - 1].offset, 1);
    assert.match(String(frames[frames.length - 1].transform), /translate3d\(1120\.0px, -448\.0px, 0\)/);
  });

  it('builds thumbnail arc keyframes starting at zero offset and landing on target', () => {
    const start = { x: 300, y: 600 };
    const target = { x: 1300, y: 48 };
    const frames = buildThumbnailFrames(start, target, 12);

    assert.equal(frames.length, 13);
    assert.match(String(frames[0].transform), /translate3d\(0\.0px, 0\.0px, 0\)/);
    assert.match(String(frames[frames.length - 1].transform), /translate3d\(1000\.0px, -552\.0px, 0\)/);
  });
});
