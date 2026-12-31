import { useEffect, useState } from 'react';
import type { ArrowIconKind, TargetArrowEvent } from '@meo-no/shared';

interface TargetArrowProps {
  arrow: TargetArrowEvent | null;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

interface Point {
  x: number;
  y: number;
}

const SHOOT_DURATION_MS = 150;
const BOUNCE_SETTLE_MS = 140;

/**
 * Accelerating velocity curve during 0..150ms (slow start -> rapidly speeds up),
 * followed by a crisp damped impact overshoot & bounce when reaching the target.
 */
function computeArrowMotion(elapsedMs: number): { progress: number; bounceOffset: number; tipScale: number } {
  if (elapsedMs <= SHOOT_DURATION_MS) {
    const t = Math.max(0, Math.min(1, elapsedMs / SHOOT_DURATION_MS));
    // Accelerating velocity curve: dv/dt > 0 (gathers momentum into impact)
    const accel = t * t * (0.4 + 0.6 * t);
    return {
      progress: Math.max(0.02, accel),
      bounceOffset: 0,
      tipScale: 0.92 + 0.08 * accel,
    };
  }
  const u = Math.min(1, (elapsedMs - SHOOT_DURATION_MS) / BOUNCE_SETTLE_MS);
  // Crisp damped spring bounce upon arrival at 150ms: overshoots forward, rebounds slightly, settles at 0
  const wave = Math.sin(u * Math.PI * 2.15) * Math.exp(-u * 4.2);
  return {
    progress: 1,
    bounceOffset: wave * 15, // px forward/back bounce along arrival tangent
    tipScale: 1 + wave * 0.14,
  };
}

/**
 * Infers the matching animated pixel icon from the arrow's explicit iconKind or Vietnamese label.
 */
function resolveArrowIcon(arrow: TargetArrowEvent): ArrowIconKind {
  if (arrow.iconKind) return arrow.iconKind;
  const lower = arrow.label.toLowerCase();
  if (lower.includes('phản đòn') || lower.includes('dội')) return 'counter';
  if (lower.includes('đéo') || lower.includes('không đâu') || lower.includes('phản chặn') || lower.includes('nope')) return 'nope';
  if (lower.includes('tấn công') || lower.includes('lượt')) return 'attack';
  if (lower.includes('cướp') || lower.includes('đoán')) return 'steal';
  if (lower.includes('xin') || lower.includes('đưa')) return 'favor';
  if (lower.includes('khóa') || lower.includes('lock') || lower.includes('quấy rối')) return 'annoy';
  if (lower.includes('sắp đặt') || lower.includes('thao túng')) return 'alter';
  if (lower.includes('soi') || lower.includes('tương lai') || lower.includes('nhìn') || lower.includes('xem')) return 'future';
  if (lower.includes('xào')) return 'shuffle';
  if (lower.includes('trả giá')) return 'bargain';
  if (lower.includes('bốc')) return 'draw';
  if (lower.includes('vua mèo') || lower.includes('siêu mèo')) return 'super_cat';
  return 'target';
}

/**
 * Strips leading raw Unicode emoji prefixes so the crisp animated pixel icon stands alone.
 */
function cleanLabel(label: string): string {
  return label.replace(/^[^\p{L}\p{N}+]+/u, '').trim() || label;
}

/**
 * Resolves either a dedicated arrow-safe anchor (`data-arrow-anchor`), a player seat anchor,
 * or a special table zone anchor ('__deck__', '__discard__').
 */
function resolveAnchorElement(container: HTMLElement, id: string): HTMLElement | null {
  if (id === '__deck__') {
    return container.querySelector<HTMLElement>('[data-table-zone="deck"]');
  }
  if (id === '__discard__') {
    return container.querySelector<HTMLElement>('[data-table-zone="discard"]');
  }
  return (
    container.querySelector<HTMLElement>(`[data-arrow-anchor="${id}"]`) ??
    container.querySelector<HTMLElement>(`[data-player-anchor="${id}"]`)
  );
}

/**
 * Compact 16x16 Animated Pixel Art icon placed cleanly at the origin/badge of the curved arrow.
 */
function ArrowPixelIcon({ kind, x, y }: { kind: ArrowIconKind; x: number; y: number }) {
  switch (kind) {
    case 'attack':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-pulse-step">
            <rect x="2" y="2" width="2" height="2" fill="#ffffff" />
            <rect x="4" y="4" width="2" height="2" fill="#fecaca" />
            <rect x="6" y="6" width="4" height="4" fill="#ef4444" />
            <rect x="10" y="10" width="2" height="2" fill="#facc15" />
            <rect x="12" y="12" width="2" height="2" fill="#fde047" />
            <rect x="12" y="2" width="2" height="2" fill="#ffffff" />
            <rect x="10" y="4" width="2" height="2" fill="#fecaca" />
            <rect x="4" y="10" width="2" height="2" fill="#facc15" />
            <rect x="2" y="12" width="2" height="2" fill="#fde047" />
          </g>
        </svg>
      );

    case 'counter':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-pulse-step">
            <rect x="3" y="2" width="10" height="7" fill="#f97316" />
            <rect x="4" y="3" width="8" height="5" fill="#facc15" />
            <rect x="4" y="9" width="8" height="2" fill="#ea580c" />
            <rect x="5" y="11" width="6" height="2" fill="#ea580c" />
            <rect x="7" y="13" width="2" height="2" fill="#c2410c" />
            <rect x="5" y="5" width="5" height="2" fill="#ffffff" />
            <rect x="6" y="4" width="1" height="4" fill="#ffffff" />
          </g>
        </svg>
      );

    case 'steal':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-bounce">
            <rect x="2" y="4" width="12" height="4" fill="#09090b" />
            <rect x="3" y="5" width="4" height="2" fill="#fde047" />
            <rect x="9" y="5" width="4" height="2" fill="#fde047" />
            <rect x="5" y="9" width="6" height="5" fill="#facc15" />
            <rect x="6" y="10" width="4" height="3" fill="#fef08a" />
          </g>
        </svg>
      );

    case 'favor':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-bounce">
            <rect x="5" y="2" width="6" height="7" fill="#fef08a" />
            <rect x="6" y="3" width="4" height="5" fill="#f59e0b" />
            <rect x="2" y="10" width="12" height="2" fill="#78350f" />
            <rect x="4" y="12" width="8" height="3" fill="#92400e" />
            <rect x="5" y="11" width="6" height="1" fill="#facc15" />
          </g>
        </svg>
      );

    case 'annoy':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-pulse-step">
            <rect x="5" y="2" width="6" height="2" fill="#fda4af" />
            <rect x="5" y="4" width="2" height="3" fill="#fda4af" />
            <rect x="9" y="4" width="2" height="3" fill="#fda4af" />
            <rect x="3" y="7" width="10" height="7" fill="#dc2626" />
            <rect x="4" y="8" width="8" height="5" fill="#ef4444" />
            <rect x="7" y="9" width="2" height="3" fill="#fef08a" />
          </g>
        </svg>
      );

    case 'nope':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-pulse-step">
            <rect x="2" y="2" width="3" height="3" fill="#93c5fd" />
            <rect x="11" y="2" width="3" height="3" fill="#93c5fd" />
            <rect x="4" y="4" width="3" height="3" fill="#60a5fa" />
            <rect x="9" y="4" width="3" height="3" fill="#60a5fa" />
            <rect x="6" y="6" width="4" height="4" fill="#ffffff" />
            <rect x="4" y="9" width="3" height="3" fill="#60a5fa" />
            <rect x="9" y="9" width="3" height="3" fill="#60a5fa" />
            <rect x="2" y="11" width="3" height="3" fill="#93c5fd" />
            <rect x="11" y="11" width="3" height="3" fill="#93c5fd" />
          </g>
        </svg>
      );

    case 'future':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-pulse-step">
            <rect x="2" y="6" width="12" height="4" fill="#fbcfe8" />
            <rect x="4" y="4" width="8" height="8" fill="#ffffff" />
            <rect x="6" y="5" width="4" height="6" fill="#db2777" />
            <rect x="7" y="6" width="2" height="4" fill="#18181b" />
            <rect x="6" y="6" width="1" height="1" fill="#fef08a" />
          </g>
        </svg>
      );

    case 'alter':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-pulse-step">
            <rect x="4" y="2" width="8" height="2" fill="#facc15" />
            <rect x="4" y="12" width="8" height="2" fill="#facc15" />
            <rect x="5" y="4" width="6" height="3" fill="#c084fc" />
            <rect x="7" y="7" width="2" height="2" fill="#fef08a" />
            <rect x="5" y="9" width="6" height="3" fill="#e879f9" />
          </g>
        </svg>
      );

    case 'shuffle':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-bounce">
            <rect x="2" y="4" width="6" height="8" fill="#fef3c7" />
            <rect x="3" y="5" width="4" height="6" fill="#dc2626" />
            <rect x="8" y="3" width="6" height="8" fill="#fef3c7" />
            <rect x="9" y="4" width="4" height="6" fill="#2563eb" />
            <rect x="5" y="12" width="6" height="2" fill="#facc15" />
          </g>
        </svg>
      );

    case 'draw':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-bounce">
            <rect x="4" y="2" width="8" height="11" fill="#bbf7d0" />
            <rect x="5" y="3" width="6" height="9" fill="#16a34a" />
            <rect x="7" y="5" width="2" height="5" fill="#fef08a" />
            <rect x="6" y="7" width="4" height="2" fill="#fef08a" />
          </g>
        </svg>
      );

    case 'bargain':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-pulse-step">
            <rect x="7" y="2" width="2" height="11" fill="#facc15" />
            <rect x="4" y="13" width="8" height="2" fill="#eab308" />
            <rect x="2" y="4" width="12" height="2" fill="#fef08a" />
            <rect x="2" y="8" width="4" height="2" fill="#f59e0b" />
            <rect x="10" y="8" width="4" height="2" fill="#ef4444" />
          </g>
        </svg>
      );

    case 'super_cat':
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-bounce">
            <rect x="3" y="3" width="2" height="3" fill="#facc15" />
            <rect x="7" y="2" width="2" height="4" fill="#fef08a" />
            <rect x="11" y="3" width="2" height="3" fill="#facc15" />
            <rect x="3" y="6" width="10" height="3" fill="#eab308" />
            <rect x="4" y="9" width="8" height="5" fill="#fb7185" />
            <rect x="5" y="10" width="2" height="2" fill="#fef08a" />
            <rect x="9" y="10" width="2" height="2" fill="#fef08a" />
          </g>
        </svg>
      );

    case 'target':
    default:
      return (
        <svg x={x} y={y} width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="px-anim-pulse-step">
            <rect x="7" y="1" width="2" height="4" fill="#fde047" />
            <rect x="7" y="11" width="2" height="4" fill="#fde047" />
            <rect x="1" y="7" width="4" height="2" fill="#fde047" />
            <rect x="11" y="7" width="4" height="2" fill="#fde047" />
            <rect x="4" y="4" width="8" height="1" fill="#facc15" />
            <rect x="4" y="11" width="8" height="1" fill="#facc15" />
            <rect x="4" y="4" width="1" height="8" fill="#facc15" />
            <rect x="11" y="4" width="1" height="8" fill="#facc15" />
            <rect x="7" y="7" width="2" height="2" fill="#ef4444" />
          </g>
        </svg>
      );
  }
}

/**
 * Draws a bold, sleek curved SVG action ribbon arrow connecting the acting player
 * to either another player seat OR a table zone (e.g. '__deck__' / '__discard__'):
 * - Thick solid-ribbon silhouette with minimal clean energy dashes & razor-sharp tip
 * - 300ms curved trajectory shoot-out animation (De Casteljau Bézier subdivision)
 * - Action label curves cleanly INSIDE the arrow ribbon via <textPath>, always right-side-up!
 */
export function TargetArrow({ arrow, containerRef }: TargetArrowProps) {
  const [coords, setCoords] = useState<{ from: Point; to: Point; width: number; height: number } | null>(null);
  const [motion, setMotion] = useState({ progress: 1, bounceOffset: 0, tipScale: 1 });

  // Compute anchor coordinates
  useEffect(() => {
    if (!arrow || !containerRef.current) {
      setCoords(null);
      return;
    }

    const compute = () => {
      const container = containerRef.current;
      if (!container) return;
      const fromEl = resolveAnchorElement(container, arrow.fromId);
      const toEl = resolveAnchorElement(container, arrow.toId);
      if (!fromEl || !toEl) {
        setCoords(null);
        return;
      }

      const cRect = container.getBoundingClientRect();
      const fRect = fromEl.getBoundingClientRect();
      const tRect = toEl.getBoundingClientRect();

      const fromCenter = {
        x: fRect.left - cRect.left + fRect.width / 2,
        y: fRect.top - cRect.top + fRect.height / 2,
      };
      const toCenter = {
        x: tRect.left - cRect.left + tRect.width / 2,
        y: tRect.top - cRect.top + tRect.height / 2,
      };

      // Snap destination cleanly to the tabletop-facing boundary of target box so the enlarged
      // arrowhead points cleanly AT the target without covering names, cards, or deck badges!
      const rawDx = toCenter.x - fromCenter.x;
      const rawDy = toCenter.y - fromCenter.y;
      const rawDist = Math.hypot(rawDx, rawDy) || 1;
      const ux = rawDx / rawDist;
      const uy = rawDy / rawDist;

      const fromPadX = Math.min(fRect.width * 0.42, 42);
      const fromPadY = Math.min(fRect.height * 0.42, 26);
      const toPadX = Math.min(tRect.width * 0.48, 66);
      const toPadY = Math.min(tRect.height * 0.48, 56);

      const startPt: Point = {
        x: fromCenter.x + ux * fromPadX,
        y: fromCenter.y + uy * fromPadY,
      };
      const endPt: Point = {
        x: toCenter.x - ux * toPadX,
        y: toCenter.y - uy * toPadY,
      };

      setCoords({
        from: startPt,
        to: endPt,
        width: cRect.width,
        height: cRect.height,
      });
    };

    compute();
    window.addEventListener('resize', compute);
    const id = window.setTimeout(compute, 60);
    return () => {
      window.removeEventListener('resize', compute);
      window.clearTimeout(id);
    };
  }, [arrow, containerRef]);

  // 150ms accelerating-velocity flight + crisp arrival impact bounce
  const arrowAnimKey = arrow ? `${arrow.id}:${arrow.fromId}:${arrow.toId}` : '';
  useEffect(() => {
    if (!arrowAnimKey) return;
    setMotion({ progress: 0.02, bounceOffset: 0, tipScale: 0.92 });
    const start = performance.now();
    const totalMs = SHOOT_DURATION_MS + BOUNCE_SETTLE_MS;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= totalMs) {
        setMotion({ progress: 1, bounceOffset: 0, tipScale: 1 });
        return;
      }
      setMotion(computeArrowMotion(elapsed));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [arrowAnimKey]);

  if (!arrow || !coords) return null;

  const { from, to, width, height } = coords;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;

  // Curve gently inside the open tabletop felt without swinging downward into HUD/cards
  const curveSign = dx < -10 ? -1 : 1;
  const curveOffset = Math.min(68, Math.max(24, dist * 0.19)) * curveSign;
  const nx = -dy / dist;
  const ny = dx / dist;
  const cx = (from.x + to.x) / 2 + nx * curveOffset;
  const cy = (from.y + to.y) / 2 + ny * curveOffset;

  // Keep arrowhead cleanly docked near target rim (space for enlarged 44px sharp tip)
  const shortenStart = 6;
  const shortenEnd = 36;
  const tStart = Math.min(0.1, shortenStart / dist);
  const tEnd = Math.max(0.86, 1 - shortenEnd / dist);

  const quad = (t: number): Point => ({
    x: (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * cx + t * t * to.x,
    y: (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * cy + t * t * to.y,
  });

  // Full trimmed curve from p0 to pEnd with exact control point cFull
  const p0 = quad(tStart);
  const pEnd = quad(tEnd);
  const cMid = {
    x: (1 - tStart) * from.x + tStart * cx,
    y: (1 - tStart) * from.y + tStart * cy,
  };
  const cEnd = {
    x: (1 - tEnd) * from.x + tEnd * cx,
    y: (1 - tEnd) * from.y + tEnd * cy,
  };
  // Approximate control point preserving exact midpoint of trimmed arc
  const midFull = quad((tStart + tEnd) / 2);
  const cTrim: Point = {
    x: 2 * midFull.x - 0.5 * (p0.x + pEnd.x),
    y: 2 * midFull.y - 0.5 * (p0.y + pEnd.y),
  };
  // Keep unused-variable quiet via direct formula (cMid/cEnd not needed)
  void cMid;
  void cEnd;

  // De Casteljau subdivision at t = motion.progress (accelerating over 150ms!)
  const p = motion.progress;
  const liveCtrl: Point = {
    x: p0.x + (cTrim.x - p0.x) * p,
    y: p0.y + (cTrim.y - p0.y) * p,
  };
  const rightCtrl: Point = {
    x: cTrim.x + (pEnd.x - cTrim.x) * p,
    y: cTrim.y + (pEnd.y - cTrim.y) * p,
  };
  const baseTip: Point = {
    x: liveCtrl.x + (rightCtrl.x - liveCtrl.x) * p,
    y: liveCtrl.y + (rightCtrl.y - liveCtrl.y) * p,
  };

  // Tangent vector & angle at the live moving arrowhead tip
  const tanX = baseTip.x - liveCtrl.x;
  const tanY = baseTip.y - liveCtrl.y;
  const tanLen = Math.hypot(tanX, tanY) || 1;
  const unitTx = tanX / tanLen;
  const unitTy = tanY / tanLen;
  const tipAngle = Math.atan2(tanY, tanX) * (180 / Math.PI);

  // Apply elastic arrival bounce along arrival tangent
  const tipX = baseTip.x + unitTx * motion.bounceOffset;
  const tipY = baseTip.y + unitTy * motion.bounceOffset;

  // Inset shaft end cleanly inside the enlarged (+30%) arrowhead collar so no shaft edge peeks out
  const shaftInset = Math.min(18, tanLen * 0.35);
  const shaftEndX = tipX - unitTx * shaftInset;
  const shaftEndY = tipY - unitTy * shaftInset;

  const fullGuideD = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${cTrim.x.toFixed(1)} ${cTrim.y.toFixed(1)} ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)}`;
  const liveRibbonD = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${liveCtrl.x.toFixed(1)} ${liveCtrl.y.toFixed(1)} ${shaftEndX.toFixed(1)} ${shaftEndY.toFixed(1)}`;

  // Always orient textPath left-to-right so curved text inside the arrow is NEVER upside-down!
  const textIsReversed = pEnd.x < p0.x;
  const textPathD = textIsReversed
    ? `M ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)} Q ${cTrim.x.toFixed(1)} ${cTrim.y.toFixed(1)} ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`
    : fullGuideD;

  const safeId = arrow.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const textPathId = `arrow-tp-${safeId}`;
  const glowId = `arrow-glow-${safeId}`;

  const iconKind = resolveArrowIcon(arrow);
  const displayLabel = cleanLabel(arrow.label);
  const textOpacity = Math.max(0, Math.min(0.96, (p - 0.35) / 0.45));

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-40 overflow-visible"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
    >
      <defs>
        <path id={textPathId} d={textPathD} />
        <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Translucent Arrow Body Group (+30% wider!) so cards/elements underneath stay visible */}
      <g opacity="0.78">
        {/* Subtle trajectory guide arc showing full flight path */}
        <path
          d={fullGuideD}
          fill="none"
          stroke={arrow.color}
          strokeWidth="6.5"
          strokeOpacity="0.2"
          strokeDasharray="20 12"
          strokeLinecap="round"
        />

        {/* Luminous wide ambient glow behind live ribbon (+30%) */}
        <path
          d={liveRibbonD}
          fill="none"
          stroke={arrow.color}
          strokeWidth="39"
          strokeOpacity="0.25"
          strokeLinecap="butt"
          filter={`url(#${glowId})`}
        />

        {/* Bold Dark Outer Outline (+30%: 26 -> 34) */}
        <path
          d={liveRibbonD}
          fill="none"
          stroke="#09090b"
          strokeWidth="34"
          strokeLinecap="butt"
        />

        {/* Thick Vibrant Colored Ribbon Body (+30%: 21 -> 27.5) */}
        <path
          d={liveRibbonD}
          fill="none"
          stroke={arrow.color}
          strokeWidth="27.5"
          strokeLinecap="butt"
        />

        {/* Deep High-Contrast Inner Channel housing curved text cleanly (+30%: 15.5 -> 20) */}
        <path
          d={liveRibbonD}
          fill="none"
          stroke="#130c1c"
          strokeOpacity="0.84"
          strokeWidth="20"
          strokeLinecap="butt"
        />

        {/* Subtle Long-Dash Flowing Energy Stream */}
        <path
          d={liveRibbonD}
          fill="none"
          stroke={arrow.color}
          strokeWidth="20"
          strokeDasharray="72 22"
          strokeLinecap="butt"
          strokeOpacity="0.28"
          className="animate-arrow-dash"
        />

        {/* Enlarged (+30%) Bold Razor-Sharp Arrowhead completely covering shaft end underneath */}
        <g
          transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)}) rotate(${tipAngle.toFixed(1)}) scale(${motion.tipScale.toFixed(3)})`}
        >
          <path
            d="M -29,-33 L 44,0 L -29,33 L -15,0 Z"
            fill={arrow.color}
            stroke="#09090b"
            strokeWidth="3.2"
            strokeLinejoin="miter"
            filter={`url(#${glowId})`}
          />
          <path d="M -12,-16 L 29,0 L -12,16 L -4,0 Z" fill="#ffffff" fillOpacity="0.48" />
        </g>

        {/* Origin Medallion with Animated Pixel Action Icon (+30%) */}
        <g transform={`translate(${p0.x.toFixed(1)}, ${p0.y.toFixed(1)})`}>
          <circle r="19" fill="#130c1c" stroke={arrow.color} strokeWidth="3" />
          <g transform="scale(1.25)">
            <ArrowPixelIcon kind={iconKind} x={-9} y={-9} />
          </g>
        </g>
      </g>

      {/* Crisp Action Label curving cleanly INSIDE the wider arrow ribbon */}
      {displayLabel && textOpacity > 0.01 && (
        <text
          fill="#fffbeb"
          fontSize="13.5"
          fontWeight="900"
          letterSpacing="0.03em"
          opacity={textOpacity.toFixed(2)}
          dominantBaseline="central"
          style={{
            paintOrder: 'stroke',
            stroke: '#09090b',
            strokeWidth: '3.6px',
            strokeLinejoin: 'round',
          }}
        >
          <textPath
            href={`#${textPathId}`}
            startOffset="50%"
            textAnchor="middle"
          >
            {displayLabel}
          </textPath>
        </text>
      )}
    </svg>
  );
}
