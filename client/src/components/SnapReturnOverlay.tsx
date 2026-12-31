import { memo, useEffect, useRef } from 'react';
import type { CardInstance } from '@meo-no/shared';
import { PlayingCard } from './PlayingCard';

export interface ReturningCardFlight {
  id: string;
  cards: CardInstance[];
  ids: string[];
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

export interface SnapDustToast {
  id: string;
  x: number;
  y: number;
  text: string;
}

/**
 * Single 60fps Rubber-Band Snap-Back Card Return:
 * Flies from drop point back to the hand slot with directional elastic elongation
 * along the travel axis (matching the rubber-band tether stretch felt when dragging out!),
 * finishing with a crisp cushioned snap-in bounce.
 */
const ReturningCardItem = memo(function ReturningCardItem({
  flight,
}: {
  flight: ReturningCardFlight;
}) {
  const elRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const start = performance.now();
    const duration = 380;
    const dx = flight.toX - flight.fromX;
    const dy = flight.toY - flight.fromY;
    const dist = Math.hypot(dx, dy);
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    // Stronger stretch for longer drag-out distances, mirroring tether pull physics
    const maxStretch = Math.min(0.28, 0.1 + dist / 1400);
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Fast snappy rubber-band acceleration then soft cushioned landing (back-out subtle settle)
      const ease = 1 - Math.pow(1 - t, 3.2);
      const curX = flight.fromX + dx * ease;
      const curY = flight.fromY + dy * ease;

      // Bell-curve stretch peaking mid-flight, then tiny landing squish at t ~ 0.85..1.0
      let sx = 1;
      let sy = 1;
      if (t < 0.82) {
        const u = t / 0.82;
        const bell = Math.sin(u * Math.PI);
        sx = 1 + maxStretch * bell;
        sy = 1 - maxStretch * 0.52 * bell;
      } else {
        const u = (t - 0.82) / 0.18;
        const squish = Math.sin(u * Math.PI);
        sx = 1 - 0.06 * squish;
        sy = 1 + 0.07 * squish;
      }

      const el = elRef.current;
      if (el) {
        el.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${angleDeg.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${(-angleDeg).toFixed(1)}deg)`;
      }

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [flight]);

  const count = flight.cards.length;

  return (
    <div
      ref={elRef}
      style={{
        marginLeft: '-63px',
        marginTop: '-89px',
        transform: `translate3d(${flight.fromX}px, ${flight.fromY}px, 0)`,
      }}
      className="fixed top-0 left-0 will-change-transform pointer-events-none"
    >
      <div className="relative">
        {flight.cards.slice(1).map((c, idx) => (
          <div
            key={c.id}
            style={{
              transform: `translate(${(idx + 1) * 8}px, ${(idx + 1) * 4}px) rotate(${(idx + 1) * 3.5}deg)`,
              zIndex: 5 - idx,
            }}
            className="absolute inset-0 pointer-events-none"
          >
            <PlayingCard type={c.type} size="md" selected />
          </div>
        ))}
        <div className="relative z-10">
          <PlayingCard type={flight.cards[0].type} size="md" selected />
          {count > 1 && (
            <span className="absolute -top-2.5 -right-2.5 z-20 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-black text-zinc-950 border-2 border-black shadow">
              ×{count}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});

/**
 * Avengers: Endgame Thanos-Snap Pixel Disintegration Box:
 * 1. Crisp red pixel rectangle with bold "Chưa tới lượt" pops at the exact drop coordinates.
 * 2. After a brief readable hold (~480ms), the box erodes right-to-left while ~110 crisp
 *    pixel blocks (red box, black border, white text pixels) peel off the dissolving front,
 *    catch an upward-right diagonal wind, curl, turn to ash, and vanish into dust!
 */
const EndgameSnapToastItem = memo(function EndgameSnapToastItem({
  toast,
}: {
  toast: SnapDustToast;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cw = 320;
    const ch = 160;
    canvas.width = cw;
    canvas.height = ch;

    // Box bounds centered inside the 320x160 particle canvas
    const boxW = 148;
    const boxH = 38;
    const boxLeft = (cw - boxW) / 2;
    const boxTop = (ch - boxH) / 2 + 12;

    interface DustPixel {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      spawnAt: number; // ms after dissolve starts
      life: number;
      r: number;
      g: number;
      b: number;
      curlPhase: number;
      curlAmp: number;
    }

    const particles: DustPixel[] = [];
    const cols = 28;
    const rows = 8;
    const cellW = boxW / cols;
    const cellH = boxH / rows;

    // Sample pixel blocks across the borderless red box, crisp white pixel text, and tilted black shadow slab below
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Right-to-left erosion wave (c = cols-1 dissolves first, c = 0 last)
        const rightProgress = 1 - c / (cols - 1);
        const jitter = (Math.random() - 0.5) * 85;
        const spawnAt = Math.max(0, rightProgress * 440 + jitter);

        const isShadowSlab = r === rows - 1 || (c === cols - 1 && r >= 2);
        const isTextBand =
          r >= 2 && r <= 5 && c >= 3 && c <= cols - 4 && Math.random() < 0.38;

        let cr = 220;
        let cg = 38;
        let cb = 38;
        if (isShadowSlab) {
          cr = 12;
          cg = 12;
          cb = 16;
        } else if (isTextBand) {
          cr = 255;
          cg = 252;
          cb = 248;
        } else if (Math.random() < 0.34) {
          cr = 239;
          cg = 68;
          cb = 68;
        } else if (Math.random() < 0.24) {
          cr = 185;
          cg = 28;
          cb = 28;
        }

        particles.push({
          x: boxLeft + c * cellW + (isShadowSlab ? 5 : 0) + (Math.random() * 2 - 1),
          y: boxTop + r * cellH + (isShadowSlab ? 5 : 0) + (Math.random() * 2 - 1),
          // Gentle upward-right Endgame wind drift
          vx: 0.55 + Math.random() * 1.45,
          vy: -(0.35 + Math.random() * 1.1),
          size: Math.random() < 0.45 ? 4 : 3,
          spawnAt,
          life: 480 + Math.random() * 380,
          r: cr,
          g: cg,
          b: cb,
          curlPhase: Math.random() * Math.PI * 2,
          curlAmp: 0.25 + Math.random() * 0.55,
        });
      }
    }

    const holdMs = 460; // Keep solid crisp red box readable first
    const erodeDur = 460; // Right-to-left wipe of the solid box
    const totalMs = 1520;
    const startTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, cw, ch);

      const boxEl = boxRef.current;
      if (elapsed < holdMs) {
        if (boxEl) {
          boxEl.style.clipPath = 'inset(-14px -14px -16px -14px)';
          boxEl.style.opacity = '1';
        }
      } else {
        const dissolveElapsed = elapsed - holdMs;
        const wipePct = Math.min(100, (dissolveElapsed / erodeDur) * 100);
        if (boxEl) {
          boxEl.style.clipPath = `inset(-14px ${wipePct.toFixed(1)}% -16px -14px)`;
          if (wipePct >= 99.5) boxEl.style.opacity = '0';
        }

        // Render active crumbling pixel dust particles blowing away on the wind
        for (const p of particles) {
          if (dissolveElapsed < p.spawnAt) continue;
          const age = dissolveElapsed - p.spawnAt;
          if (age > p.life) continue;

          const u = age / p.life; // 0..1
          const tSteps = age / 16.67;
          // Accelerating wind drift + organic curl
          const px = p.x + p.vx * tSteps * (1 + u * 0.9);
          const py =
            p.y +
            p.vy * tSteps * (1 + u * 0.65) +
            Math.sin(p.curlPhase + u * 6.5) * p.curlAmp * tSteps * 0.28;

          // Fade color gradually from crimson/white into charred Thanos-snap ash grey
          const ashMix = Math.min(1, u * 1.15);
          const ash = 78;
          const rr = Math.round(p.r + (ash - p.r) * ashMix);
          const gg = Math.round(p.g + (ash - p.g) * ashMix);
          const bb = Math.round(p.b + (ash - p.b) * ashMix);
          const alpha = Math.max(0, 1 - Math.pow(u, 1.45));
          const sz = Math.max(1.5, p.size * (1 - u * 0.55));

          ctx.fillStyle = `rgba(${rr},${gg},${bb},${alpha.toFixed(2)})`;
          ctx.fillRect(Math.round(px), Math.round(py), Math.round(sz), Math.round(sz));
        }
      }

      if (elapsed < totalMs) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [toast.id]);

  // Keep toast neatly inside viewport margins even if dropped near an edge
  const safeX =
    typeof window !== 'undefined'
      ? Math.max(96, Math.min(window.innerWidth - 96, toast.x))
      : toast.x;
  const safeY =
    typeof window !== 'undefined'
      ? Math.max(58, Math.min(window.innerHeight - 72, toast.y))
      : toast.y;

  return (
    <div
      style={{
        left: `${safeX}px`,
        top: `${safeY}px`,
      }}
      className="pointer-events-none fixed z-[96] -translate-x-1/2 -translate-y-1/2 select-none"
    >
      {/* Borderless Red Rectangle resting over an angled Solid Black Shadow Rectangle */}
      <div
        ref={boxRef}
        className="relative z-10 translate-y-[12px] animate-snap-toast-pop whitespace-nowrap"
      >
        {/* Tilted black shadow slab tucked diagonally underneath */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[#09090b] translate-x-[6px] translate-y-[6px] -rotate-[3.5deg]"
        />
        {/* Clean borderless crimson rectangle with crisp high-contrast pixel typography */}
        <div className="relative bg-red-600 px-4 py-2">
          <span className="font-pixel text-[13px] sm:text-sm font-black uppercase tracking-[0.06em] text-white drop-shadow-[2px_2px_0_rgba(9,9,11,0.85)]">
            {toast.text}
          </span>
        </div>
      </div>

      {/* 60fps Pixel Disintegration Particle Canvas overlaid cleanly over the red box */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pixel-art-crisp"
        style={{ width: 320, height: 160 }}
      />
    </div>
  );
});

export function SnapReturnOverlay({
  returns,
  snapToasts,
}: {
  returns: ReturningCardFlight[];
  snapToasts: SnapDustToast[];
}) {
  if (returns.length === 0 && snapToasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[94] overflow-hidden">
      {returns.map((f) => (
        <ReturningCardItem key={f.id} flight={f} />
      ))}
      {snapToasts.map((t) => (
        <EndgameSnapToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
