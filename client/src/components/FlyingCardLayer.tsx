import { useEffect, useRef } from 'react';
import type { CardType } from '@meo-no/shared';
import { CardBack, PlayingCard } from './PlayingCard';
import { PixelEmoji } from './PixelEmoji';

export interface ActiveFlight {
  id: string;
  kind: 'PLAY' | 'DRAW' | 'INSERT_BOMB' | 'RETURN_CARD' | 'TRANSFER';
  cardType?: CardType;
  copiedType?: CardType;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  fromRot: number;
  toRot: number;
}

export interface ActiveSwordStrike {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  isCounter: boolean;
}

export interface ActiveExplosion {
  id: string;
  x: number;
  y: number;
  victimName: string;
}

export interface ActiveEmojiBubble {
  id: string;
  x: number;
  y: number;
  emoji: string;
  label: string;
  playerName: string;
}

const SPARK_VECTORS = [
  { sx: 0, sy: -210, color: '#fef08a', size: 18 },
  { sx: 155, sy: -150, color: '#f97316', size: 22 },
  { sx: 225, sy: -25, color: '#ef4444', size: 20 },
  { sx: 175, sy: 135, color: '#facc15', size: 24 },
  { sx: 65, sy: 210, color: '#fb923c', size: 18 },
  { sx: -65, sy: 205, color: '#ef4444', size: 22 },
  { sx: -180, sy: 125, color: '#fef08a', size: 20 },
  { sx: -225, sy: -15, color: '#f97316', size: 24 },
  { sx: -160, sy: -155, color: '#ef4444', size: 19 },
  { sx: 95, sy: -195, color: '#fde047', size: 14 },
  { sx: 200, sy: 65, color: '#dc2626', size: 16 },
  { sx: -95, sy: -190, color: '#fb923c', size: 15 },
  { sx: -200, sy: 60, color: '#facc15', size: 16 },
  { sx: 12, sy: 155, color: '#ffffff', size: 14 },
];

const TRAIL_SPECS = [
  { lag: 0.055, opacity: 0.42, blur: 1.5, scaleMul: 0.98 },
  { lag: 0.115, opacity: 0.24, blur: 3.2, scaleMul: 0.95 },
  { lag: 0.175, opacity: 0.12, blur: 5.0, scaleMul: 0.91 },
];

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * High-FPS (60/120Hz) GPU-accelerated rAF flying card with multi-ghost motion blur trails:
 * - PLAY: full 360° spin + 3 motion-blur afterimages along parabolic arc.
 * - DRAW: snappy glide + 3 motion-blur afterimages + subtle 3D bank.
 * - TRANSFER: sweeping high arc between players + golden motion-blur afterimages.
 * - INSERT_BOMB: reverse bomb flight into deck + fiery trails.
 */
function SmoothFlightItem({ flight }: { flight: ActiveFlight }) {
  const mainRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const duration =
      flight.kind === 'TRANSFER'
        ? 540
        : flight.kind === 'INSERT_BOMB' || flight.kind === 'RETURN_CARD'
          ? 480
          : 440;
    const startTime = performance.now();
    const spinAmount =
      flight.kind === 'PLAY'
        ? 360
        : flight.kind === 'INSERT_BOMB' || flight.kind === 'RETURN_CARD'
          ? -360
          : flight.kind === 'TRANSFER'
            ? 24
            : 0;
    const arcLift =
      flight.kind === 'TRANSFER' ? 92 : flight.kind === 'PLAY' ? 56 : 46;

    const dx = flight.toX - flight.fromX;
    const dy = flight.toY - flight.fromY;

    const computePose = (rawT: number) => {
      const clamped = Math.max(0, Math.min(1, rawT));
      const e = easeOutCubic(clamped);
      const x = flight.fromX + dx * e;
      const y = flight.fromY + dy * e - Math.sin(clamped * Math.PI) * arcLift;
      const rot = flight.fromRot + (flight.toRot - flight.fromRot + spinAmount) * e;
      const scale = 0.86 + Math.sin(clamped * Math.PI) * 0.24 + clamped * 0.14;
      // Subtle pseudo-3D bank along flight trajectory
      const bankY = Math.max(-24, Math.min(24, (dx / 380) * Math.sin(clamped * Math.PI) * 28));
      const bankX = Math.max(-18, Math.min(18, (-dy / 380) * Math.sin(clamped * Math.PI) * 20));
      return { x, y, rot, scale, bankX, bankY };
    };

    let rafId = 0;

    const tick = (now: number) => {
      const t = (now - startTime) / duration;

      // Update main card
      const mainEl = mainRef.current;
      if (mainEl) {
        const p = computePose(t);
        const fadeOut = t > 0.88 ? Math.max(0, 1 - (t - 0.88) / 0.12) : 1;
        mainEl.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) perspective(700px) rotateX(${p.bankX.toFixed(1)}deg) rotateY(${p.bankY.toFixed(1)}deg) rotate(${p.rot.toFixed(1)}deg) scale3d(${p.scale.toFixed(3)}, ${p.scale.toFixed(3)}, 1)`;
        mainEl.style.opacity = fadeOut.toFixed(3);
      }

      // Update 3 motion-blur afterimage trails
      for (let i = 0; i < TRAIL_SPECS.length; i++) {
        const trailEl = trailRefs.current[i];
        if (!trailEl) continue;
        const spec = TRAIL_SPECS[i];
        const tt = t - spec.lag;
        if (tt <= 0 || tt >= 1.05) {
          trailEl.style.opacity = '0';
          continue;
        }
        const p = computePose(tt);
        const speedEnvelope = Math.sin(Math.min(1, tt) * Math.PI);
        const op = spec.opacity * Math.max(0.25, speedEnvelope);
        const sc = p.scale * spec.scaleMul;
        trailEl.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) perspective(700px) rotateX(${p.bankX.toFixed(1)}deg) rotateY(${p.bankY.toFixed(1)}deg) rotate(${p.rot.toFixed(1)}deg) scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1)`;
        trailEl.style.opacity = op.toFixed(3);
      }

      if (t < 1.2) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [flight]);

  const showFaceUp =
    (flight.kind === 'PLAY' || flight.kind === 'INSERT_BOMB' || flight.kind === 'TRANSFER') &&
    Boolean(flight.cardType);

  const cardVisual = showFaceUp && flight.cardType ? (
    <PlayingCard
      type={flight.cardType}
      copiedType={flight.copiedType}
      size="md"
    />
  ) : (
    <CardBack
      size="md"
      className={
        flight.kind === 'TRANSFER' || flight.kind === 'RETURN_CARD'
          ? 'ring-2 ring-amber-300 shadow-[0_0_20px_rgba(250,204,21,0.75)]'
          : ''
      }
    />
  );

  return (
    <>
      {/* 3 GPU Motion-Blur Afterimage Ghosts */}
      {TRAIL_SPECS.map((spec, idx) => (
        <div
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          style={{
            marginLeft: '-63px',
            marginTop: '-89px',
            opacity: 0,
            filter:
              flight.kind === 'TRANSFER'
                ? `blur(${spec.blur}px) drop-shadow(0 0 12px rgba(250, 204, 21, 0.7))`
                : `blur(${spec.blur}px)`,
          }}
          className="absolute top-0 left-0 will-change-transform"
        >
          {cardVisual}
        </div>
      ))}

      {/* Crisp Main Flying Card */}
      <div
        ref={mainRef}
        style={{
          marginLeft: '-63px',
          marginTop: '-89px',
          opacity: 0,
        }}
        className="absolute top-0 left-0 will-change-transform"
      >
        {cardVisual}
      </div>
    </>
  );
}

interface FlyingCardLayerProps {
  flights: ActiveFlight[];
  swordStrikes?: ActiveSwordStrike[];
  explosions?: ActiveExplosion[];
  emojiBubbles?: ActiveEmojiBubble[];
}

/**
 * Renders 60/120fps GPU-accelerated flying cards (Play with spin + blur, Draw with blur,
 * Transfer between players, Bomb Return), pixel sword thrusts, EPIC explosions,
 * and floating animated Pixel Emoji bubbles!
 */
export function FlyingCardLayer({
  flights,
  swordStrikes = [],
  explosions = [],
  emojiBubbles = [],
}: FlyingCardLayerProps) {
  if (
    flights.length === 0 &&
    swordStrikes.length === 0 &&
    explosions.length === 0 &&
    emojiBubbles.length === 0
  ) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[75] overflow-hidden">
      {/* High-FPS Motion-Blurred Flying Cards */}
      {flights.map((f) => (
        <SmoothFlightItem key={f.id} flight={f} />
      ))}

      {/* Pixel Sword Thrust Animations (Attack & Counter) */}
      {swordStrikes.map((s) => {
        const dx = s.toX - s.fromX;
        const dy = s.toY - s.fromY;
        const angleDeg = Math.atan2(dy, dx) * (180 / Math.PI);
        const cssVars = {
          '--from-x': `${s.fromX}px`,
          '--from-y': `${s.fromY}px`,
          '--to-x': `${s.toX}px`,
          '--to-y': `${s.toY}px`,
          '--dx': `${dx}px`,
          '--dy': `${dy}px`,
          '--angle': `${angleDeg}deg`,
        } as React.CSSProperties;

        const trailColor = s.isCounter ? '#facc15' : '#ef4444';
        const glowColor = s.isCounter
          ? 'drop-shadow(0 0 14px rgba(250, 204, 21, 0.95))'
          : 'drop-shadow(0 0 14px rgba(239, 68, 68, 0.95))';

        return (
          <div key={s.id}>
            <div
              style={{ ...cssVars, filter: glowColor }}
              className="absolute top-0 left-0 -ml-20 -mt-8 animate-sword-thrust"
            >
              <svg
                viewBox="0 0 36 14"
                shapeRendering="crispEdges"
                className="w-40 h-16 pixel-art-crisp"
              >
                <rect x="0" y="6" width="6" height="2" fill={trailColor} opacity="0.55" />
                <rect x="2" y="4" width="4" height="1" fill={trailColor} opacity="0.4" />
                <rect x="2" y="9" width="4" height="1" fill={trailColor} opacity="0.4" />
                <rect x="6" y="5" width="2" height="4" fill="#facc15" />
                <rect x="8" y="6" width="4" height="2" fill="#78350f" />
                <rect x="12" y="2" width="2" height="10" fill="#f59e0b" />
                <rect x="13" y="3" width="1" height="8" fill="#fef08a" />
                <rect x="14" y="4" width="16" height="6" fill="#cbd5e1" />
                <rect x="14" y="4" width="16" height="2" fill="#f8fafc" />
                <rect x="14" y="8" width="15" height="2" fill="#64748b" />
                <rect x="15" y="6" width="13" height="2" fill={trailColor} />
                <rect x="30" y="5" width="3" height="4" fill="#f8fafc" />
                <rect x="33" y="6" width="3" height="2" fill="#ffffff" />
              </svg>
            </div>

            <div
              style={cssVars}
              className="absolute top-0 left-0 -ml-10 -mt-10 animate-sword-impact"
            >
              <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-20 h-20 pixel-art-crisp">
                <rect x="7" y="1" width="2" height="14" fill={trailColor} />
                <rect x="1" y="7" width="14" height="2" fill={trailColor} />
                <rect x="3" y="3" width="2" height="2" fill="#fef08a" />
                <rect x="11" y="3" width="2" height="2" fill="#fef08a" />
                <rect x="3" y="11" width="2" height="2" fill="#fef08a" />
                <rect x="11" y="11" width="2" height="2" fill="#fef08a" />
                <rect x="6" y="6" width="4" height="4" fill="#ffffff" />
              </svg>
            </div>
          </div>
        );
      })}

      {/* EPIC EXPLODING KITTEN DETONATIONS */}
      {explosions.map((exp) => (
        <div key={exp.id} className="fixed inset-0 z-[85]">
          <div
            className="absolute inset-0 animate-boom-flash"
            style={{
              background:
                'radial-gradient(circle at center, rgba(255,255,230,0.95) 0%, rgba(249,115,22,0.75) 45%, rgba(185,28,28,0.5) 100%)',
            }}
          />

          <div style={{ left: `${exp.x}px`, top: `${exp.y}px` }} className="absolute">
            <div className="absolute w-32 h-32 rounded-full border-[6px] border-amber-200 shadow-[0_0_50px_rgba(251,191,36,1)] animate-boom-shockwave" />
            <div
              className="absolute w-28 h-28 rounded-full border-[8px] border-orange-500 shadow-[0_0_60px_rgba(239,68,68,1)] animate-boom-shockwave"
              style={{ animationDelay: '90ms' }}
            />
            <div
              className="absolute w-24 h-24 rounded-full bg-red-600/60 animate-boom-shockwave"
              style={{ animationDelay: '160ms' }}
            />

            {SPARK_VECTORS.map((sp, idx) => (
              <div
                key={idx}
                style={
                  {
                    '--sx': `${sp.sx}px`,
                    '--sy': `${sp.sy}px`,
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    marginLeft: `${-sp.size / 2}px`,
                    marginTop: `${-sp.size / 2}px`,
                    backgroundColor: sp.color,
                    animationDelay: `${(idx % 4) * 35}ms`,
                  } as React.CSSProperties
                }
                className="absolute border-2 border-black shadow-[0_0_16px_rgba(249,115,22,0.95)] animate-boom-spark"
              />
            ))}
          </div>

          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="flex flex-col items-center gap-3 animate-boom-banner">
              <div className="scale-125 drop-shadow-[0_0_32px_rgba(239,68,68,1)]">
                <PlayingCard type="EXPLODING_KITTEN" size="md" />
              </div>
              <div className="rounded-2xl bg-gradient-to-r from-red-950/95 via-orange-700/95 to-red-950/95 px-7 py-3 border-4 border-amber-300 shadow-[0_0_55px_rgba(239,68,68,0.95)] text-center">
                <div className="font-display text-3xl sm:text-4xl text-amber-200 tracking-wide drop-shadow-[0_3px_0_#000]">
                  💥 BÙM!! MÈO NỔ!! 💥
                </div>
                <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                  {exp.victimName} đã nổ tung và bị loại khỏi bàn!
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* FLOATING ANIMATED PIXEL EMOJI SPEECH BUBBLES */}
      {emojiBubbles.map((em) => (
        <div
          key={em.id}
          style={{ left: `${em.x}px`, top: `${em.y}px` }}
          className="absolute z-[78] animate-emoji-float"
        >
          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-black bg-[#1e162e]/95 px-3.5 py-2 shadow-[4px_4px_0_rgba(0,0,0,0.85)] whitespace-nowrap">
            <PixelEmoji emoji={em.emoji} className="w-10 h-10 shrink-0 drop-shadow-[0_2px_0_#000]" />
            <div className="flex flex-col text-left leading-tight">
              <span className="text-[10px] font-bold text-amber-300/90 max-w-[110px] truncate">
                {em.playerName}
              </span>
              <span className="text-xs font-extrabold text-white">{em.label}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
