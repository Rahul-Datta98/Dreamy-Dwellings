export interface Point {
  x: number;
  y: number;
}

export interface ParticleSeed {
  id: number;
  kind: 'diamond' | 'pearl' | 'spark';
  size: number;
  color: string;
  controlOffset: Point;
  burstOffset: Point;
  duration: number;
  delay: number;
  rotation: number;
}

/**
 * Evaluates a point along a quadratic Bezier curve at parameter t in [0, 1].
 */
export function quadBezier(p0: Point, p1: Point, p2: Point, t: number): Point {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

/**
 * Builds deterministic-spread keyframes that first bloom softly outward
 * from the origin button and then sweep smoothly along a curved arc to the bag.
 */
export function buildParticleFrames(
  start: Point,
  target: Point,
  seed: ParticleSeed,
  steps = 14
): Keyframe[] {
  const midX = (start.x + target.x) * 0.5 + seed.controlOffset.x;
  const midY = Math.min(start.y, target.y) + seed.controlOffset.y;
  const burstPoint: Point = {
    x: start.x + seed.burstOffset.x,
    y: start.y + seed.burstOffset.y,
  };
  const controlPoint: Point = { x: midX, y: midY };

  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    // Ease out burst during first 22%, then sweep along arc into the bag
    const pos =
      u < 0.22
        ? {
            x: start.x + (burstPoint.x - start.x) * (u / 0.22),
            y: start.y + (burstPoint.y - start.y) * (u / 0.22),
          }
        : quadBezier(burstPoint, controlPoint, target, (u - 0.22) / 0.78);

    const scale =
      u < 0.18
        ? 0.35 + (u / 0.18) * 0.9
        : u < 0.78
        ? 1.25 - ((u - 0.18) / 0.6) * 0.38
        : 0.87 - ((u - 0.78) / 0.22) * 0.55;

    const opacity =
      u < 0.1 ? u / 0.1 : u > 0.86 ? (1 - u) / 0.14 : 1;

    const dx = pos.x - start.x;
    const dy = pos.y - start.y;
    const rot = seed.rotation * u;

    frames.push({
      transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`,
      opacity: Number(opacity.toFixed(3)),
      offset: u,
    });
  }
  return frames;
}

/**
 * Generates an editorial palette set of antique-brass, alabaster, and obsidian-teal particles.
 */
export function generateParticleSeeds(count = 14): ParticleSeed[] {
  const palette = ['#D8BC84', '#B7924F', '#8E6B32', '#FAF8F3', '#1D3530', '#132223'];
  const kinds: ParticleSeed['kind'][] = ['diamond', 'pearl', 'spark', 'pearl', 'diamond'];

  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const radius = 28 + Math.random() * 44;
    const arcSide = i % 2 === 0 ? 1 : -1;

    return {
      id: i,
      kind: kinds[i % kinds.length],
      size: 4 + (i % 3) * 2 + Math.random() * 2,
      color: palette[i % palette.length],
      burstOffset: {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius - 14,
      },
      controlOffset: {
        x: arcSide * (55 + Math.random() * 95),
        y: -70 - Math.random() * 90,
      },
      duration: 620 + Math.random() * 190,
      delay: i * 16,
      rotation: arcSide * (120 + Math.random() * 200),
    };
  });
}

/**
 * Builds keyframes for the miniature product card gliding along a high graceful arc.
 */
export function buildThumbnailFrames(start: Point, target: Point, steps = 18): Keyframe[] {
  const dxTotal = target.x - start.x;
  const control: Point = {
    x: start.x + dxTotal * 0.35 + (dxTotal >= 0 ? -40 : 40),
    y: Math.min(start.y, target.y) - Math.max(90, Math.abs(target.y - start.y) * 0.25),
  };

  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pos = quadBezier(start, control, target, t);
    const dx = pos.x - start.x;
    const dy = pos.y - start.y;

    const scale =
      t < 0.14
        ? 0.55 + (t / 0.14) * 0.5
        : 1.05 - Math.pow((t - 0.14) / 0.86, 1.3) * 0.78;

    const tilt = (dxTotal >= 0 ? 1 : -1) * Math.sin(t * Math.PI) * 10;
    const opacity = t < 0.08 ? t / 0.08 : t > 0.88 ? (1 - t) / 0.12 : 1;

    frames.push({
      transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)`,
      opacity: Number(opacity.toFixed(3)),
      offset: t,
    });
  }
  return frames;
}
