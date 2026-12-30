import { memo, useEffect, useRef } from 'react';
import type { CardInstance } from '@meo-no/shared';
import { PlayingCard } from './PlayingCard';

export interface HeldCardState {
  cards: CardInstance[];
  ids: string[];
  startX: number;
  startY: number;
  isOverValidZone: boolean;
}

interface HeldCardOverlayProps {
  held: HeldCardState | null;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Renders the currently grabbed card(s) with smooth, natural pseudo-3D banking
 * (CSS perspective rotateX / rotateY + dynamic specular light reflection + parallax shadow).
 *
 * Key stability guarantee:
 * - The rAF physics loop is keyed ONLY on `dragSessionKey` (not the `held` object identity),
 *   so entering drop zones (`isOverValidZone`), reordering slots, or parent countdown ticks
 *   NEVER restart the physics loop or cause sudden tilt kicks/jitter.
 */
export const HeldCardOverlay = memo(function HeldCardOverlay({
  held,
  pointerRef,
}: HeldCardOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  const dragSessionKey = held && held.cards.length > 0 ? held.ids.join(',') : '';

  useEffect(() => {
    if (!dragSessionKey) return;

    let posX = pointerRef.current.x;
    let posY = pointerRef.current.y;
    let prevX = posX;
    let prevY = posY;

    // Low-pass filtered pointer velocity to eliminate mouse-polling spikes
    let smoothVx = 0;
    let smoothVy = 0;

    // Gentle, natural 3D tilt spring state
    let rotX = 7;
    let rotXVel = 0;
    let rotY = 0;
    let rotYVel = 0;

    let scale = 1.02;
    let scaleVel = 0.02;
    let lastTime = performance.now();
    let rafId = 0;

    const applyTransforms = () => {
      const el = containerRef.current;
      if (el) {
        el.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0) perspective(720px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1)`;
      }

      const sheen = sheenRef.current;
      if (sheen) {
        const glossX = 50 + rotY * 1.4;
        const glossY = 50 - rotX * 1.4;
        const intensity = Math.min(0.38, (Math.hypot(rotX, rotY) / 42) * 0.34 + 0.07);
        sheen.style.background = `radial-gradient(circle at ${glossX.toFixed(1)}% ${glossY.toFixed(1)}%, rgba(255,255,255,${intensity.toFixed(2)}) 0%, rgba(255,255,255,0.05) 42%, transparent 72%)`;
      }

      const sh = shadowRef.current;
      if (sh) {
        const shX = posX + rotY * 0.55;
        const shY = posY + 26 + rotX * 0.45;
        const shScaleX = Math.max(0.76, Math.cos((rotY * Math.PI) / 180) * 0.96);
        const shScaleY = Math.max(0.76, Math.cos((rotX * Math.PI) / 180) * 0.96);
        sh.style.transform = `translate3d(${shX.toFixed(1)}px, ${shY.toFixed(1)}px, 0) scale3d(${shScaleX.toFixed(3)}, ${shScaleY.toFixed(3)}, 1)`;
      }
    };

    // Position immediately on mount so frame 0 never flashes at (0, 0)
    applyTransforms();

    const step = (now: number) => {
      // Delta-time normalized to 60fps for consistent feel across 60/120/144Hz monitors
      const dt = Math.min(1.8, Math.max(0.35, (now - lastTime) / 16.667));
      lastTime = now;

      const targetX = pointerRef.current.x;
      const targetY = pointerRef.current.y;

      const rawVx = (targetX - prevX) / dt;
      const rawVy = (targetY - prevY) / dt;
      prevX = targetX;
      prevY = targetY;

      // Smooth velocity (exponential moving average) prevents high-DPI jitter
      const velAlpha = 1 - Math.pow(0.68, dt);
      smoothVx += (rawVx - smoothVx) * velAlpha;
      smoothVy += (rawVy - smoothVy) * velAlpha;

      // Responsive GPU position follow
      const follow = 1 - Math.pow(0.38, dt);
      posX += (targetX - posX) * follow;
      posY += (targetY - posY) * follow;

      // Natural aerodynamic 3D tilt (clamped gently for realistic weight)
      const targetRotY = Math.max(-28, Math.min(28, -smoothVx * 1.45));
      const targetRotX = Math.max(-24, Math.min(24, smoothVy * 1.3 + 4));

      // Critically damped spring — smooth & snappy with zero violent oscillation
      const k = 0.14 * dt;
      const damp = Math.pow(0.72, dt);

      rotYVel = (rotYVel + (targetRotY - rotY) * k) * damp;
      rotY += rotYVel * dt;

      rotXVel = (rotXVel + (targetRotX - rotX) * k) * damp;
      rotX += rotXVel * dt;

      const targetScale = 1.1;
      scaleVel = (scaleVel + (targetScale - scale) * 0.2 * dt) * Math.pow(0.7, dt);
      scale += scaleVel * dt;

      applyTransforms();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [dragSessionKey, pointerRef]);

  if (!held || held.cards.length === 0) return null;

  const count = held.cards.length;

  return (
    <div className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
      {/* Parallax 3D floating shadow beneath card */}
      <div
        ref={shadowRef}
        style={{
          marginLeft: '-63px',
          marginTop: '-89px',
        }}
        className="absolute top-0 left-0 w-[126px] h-[178px] rounded-xl bg-black/50 blur-lg will-change-transform"
      />

      {/* Pseudo-3D banking held card(s) */}
      <div
        ref={containerRef}
        style={{
          transformOrigin: '50% 50%',
          marginLeft: '-63px',
          marginTop: '-89px',
          transformStyle: 'preserve-3d',
        }}
        className="absolute top-0 left-0 will-change-transform"
      >
        <div className="relative">
          {/* Depth-layered trailing cards behind primary card when dragging a 2/3/5-card combo */}
          {held.cards.slice(1).map((c, idx) => {
            const offset = (idx + 1) * 9;
            return (
              <div
                key={c.id}
                style={{
                  transform: `translate3d(${offset}px, ${offset * 0.55}px, ${-(idx + 1) * 6}px)`,
                  zIndex: 10 - idx,
                }}
                className="absolute inset-0 opacity-95"
              >
                <PlayingCard type={c.type} size="md" />
              </div>
            );
          })}

          <div className="relative z-20 rounded-[6px] overflow-hidden">
            <PlayingCard
              type={held.cards[0].type}
              size="md"
              highlighted
              className={
                held.isOverValidZone
                  ? 'ring-4 ring-amber-300 shadow-[0_0_28px_rgba(250,204,21,0.75)]'
                  : 'shadow-[0_18px_36px_rgba(0,0,0,0.65)]'
              }
            />
            {/* Dynamic 3D specular gloss sheen layer */}
            <div
              ref={sheenRef}
              className="pointer-events-none absolute inset-0 z-30 rounded-[6px]"
            />
            {count > 1 && (
              <span className="absolute -top-3 -right-3 z-40 rounded-lg bg-amber-400 px-2.5 py-0.5 text-xs font-black text-zinc-950 border-2 border-black shadow-[2px_2px_0_#000]">
                ×{count} lá
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
