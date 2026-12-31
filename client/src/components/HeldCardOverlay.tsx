import { memo, useEffect, useRef } from 'react';
import type { CardInstance } from '@meo-no/shared';
import { PlayingCard } from './PlayingCard';

export interface HeldCardState {
  cards: CardInstance[];
  ids: string[];
  startX: number;
  startY: number;
  isOverValidZone: boolean;
  /**
   * When set (dragging from hand in GameTable), the card feels rubber-band tethered
   * to the hand (stretching & resisting) until pointerY <= tetherReleaseY (reaches the table),
   * at which point it snaps free with a juicy bounce and immediately enters 3D banking drag!
   */
  tetherReleaseY?: number;
}

interface HeldCardOverlayProps {
  held: HeldCardState | null;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Renders grabbed card(s) at 60/120fps:
 * 1. Tethered Phase (while still in hand below tabletop): rubber-band directional stretch & resistance
 *    as if snagging against the fanned hand.
 * 2. Snap-Free Bounce (moment pointer crosses onto/past the tabletop): pops loose with a crisp
 *    ~220ms elastic bounce and zips smoothly to the cursor.
 * 3. Free 3D Drag Phase: natural pseudo-3D aerodynamic banking (rotateX / rotateY) + dynamic specular sheen
 *    + parallax floating shadow.
 */
export const HeldCardOverlay = memo(function HeldCardOverlay({
  held,
  pointerRef,
}: HeldCardOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  const dragSessionKey = held && held.cards.length > 0 ? held.ids.join(',') : '';
  const initialStartX = held?.startX ?? 0;
  const initialStartY = held?.startY ?? 0;
  const initialTetherY = held?.tetherReleaseY;

  useEffect(() => {
    if (!dragSessionKey) return;
    document.body.classList.add('meo-cursor-dragging');

    const anchorX = initialStartX || pointerRef.current.x;
    const anchorY = initialStartY || pointerRef.current.y;
    const tetherY = initialTetherY;

    let released = typeof tetherY !== 'number' || pointerRef.current.y <= tetherY;
    let releaseTime = released ? performance.now() - 1000 : 0;

    let posX = released ? pointerRef.current.x : anchorX;
    let posY = released ? pointerRef.current.y : anchorY;
    let prevX = pointerRef.current.x;
    let prevY = pointerRef.current.y;

    // Low-pass filtered pointer velocity for jitter-free 3D banking
    let smoothVx = 0;
    let smoothVy = 0;

    // 3D tilt spring state
    let rotX = 7;
    let rotXVel = 0;
    let rotY = 0;
    let rotYVel = 0;

    let scale = released ? 1.02 : 1.0;
    let scaleVel = released ? 0.02 : 0;
    let lastTime = performance.now();
    let rafId = 0;

    const applyFreeTransforms = (now: number) => {
      // Short elastic bounce (~240ms) right after snapping free from hand
      const sinceRelease = now - releaseTime;
      let bounceScaleX = scale;
      let bounceScaleY = scale;
      if (sinceRelease >= 0 && sinceRelease < 260) {
        const u = sinceRelease / 260;
        const wave = Math.sin(u * Math.PI * 2.35) * Math.exp(-u * 4.4);
        bounceScaleX = scale * (1 - wave * 0.16);
        bounceScaleY = scale * (1 + wave * 0.22);
      }

      const el = containerRef.current;
      if (el) {
        el.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0) perspective(720px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(${bounceScaleX.toFixed(3)}, ${bounceScaleY.toFixed(3)}, 1)`;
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

    const applyTetheredTransforms = (now: number, targetX: number, targetY: number) => {
      const dx = targetX - anchorX;
      const dy = targetY - anchorY;
      const dist = Math.hypot(dx, dy);
      const ux = dist > 0.01 ? dx / dist : 0;
      const uy = dist > 0.01 ? dy / dist : -1;

      // Rubber-band resistance: card resists moving fully to pointer while snagged in hand
      const pulled = Math.min(64, dist * 0.42);
      posX = anchorX + ux * pulled;
      posY = anchorY + uy * pulled;

      // Directional volume-preserving rubber-band elongation along the exact pull vector
      const pullDeg = Math.atan2(dy, dx) * (180 / Math.PI);
      const stretch = 1 + Math.min(0.46, dist / 205);
      const squash = 1 / Math.sqrt(stretch);
      const tensionTilt =
        dist > 40 ? Math.sin(now * 0.04) * Math.min(2.4, (dist - 40) * 0.025) : 0;

      const el = containerRef.current;
      if (el) {
        el.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0) rotate(${pullDeg.toFixed(2)}deg) scale3d(${stretch.toFixed(3)}, ${squash.toFixed(3)}, 1) rotate(${(-pullDeg + tensionTilt).toFixed(2)}deg)`;
      }

      const sheen = sheenRef.current;
      if (sheen) {
        const intensity = Math.min(0.32, (dist / 180) * 0.28 + 0.06);
        sheen.style.background = `radial-gradient(circle at ${(50 + ux * 24).toFixed(1)}% ${(50 + uy * 24).toFixed(1)}%, rgba(255,255,255,${intensity.toFixed(2)}) 0%, transparent 68%)`;
      }

      const sh = shadowRef.current;
      if (sh) {
        sh.style.transform = `translate3d(${posX.toFixed(1)}px, ${(posY + 12).toFixed(1)}px, 0) scale3d(${(0.92 * squash).toFixed(3)}, ${(0.92 * stretch).toFixed(3)}, 1)`;
      }
    };

    // Apply frame 0 immediately so there's never a (0,0) flash
    if (released) {
      applyFreeTransforms(lastTime);
    } else {
      applyTetheredTransforms(lastTime, pointerRef.current.x, pointerRef.current.y);
    }

    const step = (now: number) => {
      const dt = Math.min(1.8, Math.max(0.35, (now - lastTime) / 16.667));
      lastTime = now;

      const targetX = pointerRef.current.x;
      const targetY = pointerRef.current.y;

      const rawVx = (targetX - prevX) / dt;
      const rawVy = (targetY - prevY) / dt;
      prevX = targetX;
      prevY = targetY;

      const velAlpha = 1 - Math.pow(0.68, dt);
      smoothVx += (rawVx - smoothVx) * velAlpha;
      smoothVy += (rawVy - smoothVy) * velAlpha;

      // Check tether release threshold (crossing onto or past the tabletop mat!)
      if (!released && typeof tetherY === 'number') {
        const pullDist = Math.hypot(targetX - anchorX, targetY - anchorY);
        if (targetY <= tetherY || pullDist >= 185) {
          released = true;
          releaseTime = now;
          // Crisp snap-free spring pop!
          scale = 1.04;
          scaleVel = 0.088;
          rotX = -10;
          rotXVel = 3.2;
          rotYVel = Math.max(-6, Math.min(6, -smoothVx * 0.25));
        } else {
          applyTetheredTransforms(now, targetX, targetY);
          rafId = window.requestAnimationFrame(step);
          return;
        }
      }

      // Free 3D aerodynamic drag physics (zips smoothly from snap point to pointer)
      const follow = 1 - Math.pow(0.34, dt);
      posX += (targetX - posX) * follow;
      posY += (targetY - posY) * follow;

      const targetRotY = Math.max(-28, Math.min(28, -smoothVx * 1.45));
      const targetRotX = Math.max(-24, Math.min(24, smoothVy * 1.3 + 4));

      const k = 0.14 * dt;
      const damp = Math.pow(0.72, dt);

      rotYVel = (rotYVel + (targetRotY - rotY) * k) * damp;
      rotY += rotYVel * dt;

      rotXVel = (rotXVel + (targetRotX - rotX) * k) * damp;
      rotX += rotXVel * dt;

      const targetScale = 1.1;
      scaleVel = (scaleVel + (targetScale - scale) * 0.22 * dt) * Math.pow(0.7, dt);
      scale += scaleVel * dt;

      applyFreeTransforms(now);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.classList.remove('meo-cursor-dragging');
    };
  }, [dragSessionKey, initialStartX, initialStartY, initialTetherY, pointerRef]);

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

      {/* Rubber-band tethered -> snap-bounce -> 3D banking held card(s) */}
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
            {/* Dynamic specular gloss sheen layer */}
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
