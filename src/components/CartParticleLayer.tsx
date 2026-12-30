import { useEffect, useRef } from 'react';
import {
  buildParticleFrames,
  buildThumbnailFrames,
  generateParticleSeeds,
  type Point,
} from '../utils/particlePhysics';

export interface FlyingBagPayload {
  sourceRect: DOMRect;
  image?: string;
  targetSelector?: string;
  onArrive?: () => void;
}

const ARRIVAL_SPARKS = [
  { x: -16, y: -18, s: 5 },
  { x: -4, y: -24, s: 6 },
  { x: 10, y: -22, s: 5 },
  { x: 18, y: -14, s: 4 },
];

type LaunchListener = (payload: FlyingBagPayload) => void;
const listeners = new Set<LaunchListener>();

/**
 * Triggers the flying product thumbnail and antique-brass particle stream
 * from an Add to Bag button toward the header Bag target (or drawer header).
 */
export function launchCartParticles(payload: FlyingBagPayload): void {
  if (typeof window === 'undefined') return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    payload.onArrive?.();
    return;
  }
  listeners.forEach((fn) => fn(payload));
}

function triggerTargetPulse(targetEl: Element) {
  targetEl.classList.remove('bag-arrival-pulse');
  // Force reflow so rapid consecutive adds re-trigger the pulse
  void (targetEl as HTMLElement).offsetWidth;
  targetEl.classList.add('bag-arrival-pulse');
  window.setTimeout(() => {
    targetEl.classList.remove('bag-arrival-pulse');
  }, 560);
}

export function CartParticleLayer() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleLaunch: LaunchListener = ({
      sourceRect,
      image,
      targetSelector = '[data-cart-target]',
      onArrive,
    }) => {
      const container = layerRef.current;
      if (!container) {
        onArrive?.();
        return;
      }

      const targetEl =
        document.querySelector(targetSelector) || document.querySelector('[data-cart-target]');
      if (!targetEl) {
        onArrive?.();
        return;
      }

      const targetRect = targetEl.getBoundingClientRect();
      const start: Point = {
        x: sourceRect.left + sourceRect.width * 0.5,
        y: sourceRect.top + sourceRect.height * 0.5,
      };
      const target: Point = {
        x: targetRect.left + targetRect.width * 0.5,
        y: targetRect.top + targetRect.height * 0.5,
      };

      const activeAnimations: Animation[] = [];
      const createdNodes: HTMLElement[] = [];

      // 1. Expanding antique-brass origin ring ripple
      const ring = document.createElement('span');
      ring.className = 'dd-particle-ring';
      ring.style.left = `${start.x}px`;
      ring.style.top = `${start.y}px`;
      container.appendChild(ring);
      createdNodes.push(ring);

      const ringAnim = ring.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.35)', opacity: 0.9 },
          { transform: 'translate(-50%, -50%) scale(1.9)', opacity: 0 },
        ],
        { duration: 480, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
      );
      activeAnimations.push(ringAnim);
      ringAnim.onfinish = () => ring.remove();

      // 2. Miniature product thumbnail gliding along a graceful high arc
      const thumbDuration = 660;
      if (image) {
        const thumb = document.createElement('div');
        thumb.className = 'dd-flying-thumb';
        thumb.style.left = `${start.x - 22}px`;
        thumb.style.top = `${start.y - 27}px`;

        const img = document.createElement('img');
        img.src = image;
        img.alt = '';
        img.referrerPolicy = 'no-referrer';
        img.className = 'w-full h-full object-cover';
        thumb.appendChild(img);

        container.appendChild(thumb);
        createdNodes.push(thumb);

        const thumbAnim = thumb.animate(buildThumbnailFrames(start, target), {
          duration: thumbDuration,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        });
        activeAnimations.push(thumbAnim);
        thumbAnim.onfinish = () => thumb.remove();
      }

      // 3. Staggered antique-brass, alabaster, and obsidian-teal particle motes
      const seeds = generateParticleSeeds(14);
      seeds.forEach((seed) => {
        const dot = document.createElement('span');
        dot.className =
          seed.kind === 'diamond'
            ? 'dd-particle-diamond'
            : seed.kind === 'spark'
            ? 'dd-particle-spark'
            : 'dd-particle-pearl';
        dot.style.left = `${start.x - seed.size * 0.5}px`;
        dot.style.top = `${start.y - seed.size * 0.5}px`;
        dot.style.width = `${seed.size}px`;
        dot.style.height = `${seed.size}px`;
        dot.style.backgroundColor = seed.color;
        dot.style.boxShadow =
          seed.color === '#D8BC84' || seed.color === '#B7924F'
            ? '0 0 8px rgba(216, 188, 132, 0.7)'
            : '0 2px 6px rgba(14, 24, 25, 0.22)';

        container.appendChild(dot);
        createdNodes.push(dot);

        const anim = dot.animate(buildParticleFrames(start, target, seed), {
          duration: seed.duration,
          delay: seed.delay,
          easing: 'cubic-bezier(0.18, 0.85, 0.32, 1)',
          fill: 'forwards',
        });
        activeAnimations.push(anim);
        anim.onfinish = () => dot.remove();
      });

      // 4. Arrival pulse + tiny crown sparks right at the Bag button
      window.setTimeout(() => {
        triggerTargetPulse(targetEl);

        ARRIVAL_SPARKS.forEach((sp, idx) => {
          const spark = document.createElement('span');
          spark.className = 'dd-particle-diamond';
          spark.style.left = `${target.x - sp.s * 0.5}px`;
          spark.style.top = `${target.y - sp.s * 0.5}px`;
          spark.style.width = `${sp.s}px`;
          spark.style.height = `${sp.s}px`;
          spark.style.backgroundColor = idx % 2 === 0 ? '#D8BC84' : '#8E6B32';
          spark.style.boxShadow = '0 0 10px rgba(216, 188, 132, 0.85)';
          container.appendChild(spark);

          const sparkAnim = spark.animate(
            [
              {
                transform: 'translate3d(0, 0, 0) scale(0.4) rotate(45deg)',
                opacity: 1,
              },
              {
                transform: `translate3d(${sp.x}px, ${sp.y}px, 0) scale(1.1) rotate(135deg)`,
                opacity: 0.9,
                offset: 0.55,
              },
              {
                transform: `translate3d(${sp.x * 1.35}px, ${sp.y * 1.25}px, 0) scale(0.1) rotate(225deg)`,
                opacity: 0,
              },
            ],
            {
              duration: 420,
              delay: idx * 25,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'forwards',
            }
          );
          sparkAnim.onfinish = () => spark.remove();
        });

        onArrive?.();
      }, thumbDuration - 70);

      // Failsafe cleanup in case tab is backgrounded
      window.setTimeout(() => {
        createdNodes.forEach((node) => {
          if (node.parentNode) node.remove();
        });
        activeAnimations.forEach((a) => a.cancel());
      }, 1500);
    };

    listeners.add(handleLaunch);
    return () => {
      listeners.delete(handleLaunch);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-particle-layer="true"
      className="fixed inset-0 z-[90] pointer-events-none overflow-hidden"
    />
  );
}
