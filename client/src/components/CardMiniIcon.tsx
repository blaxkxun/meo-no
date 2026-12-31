import { memo } from 'react';
import type { CardType } from '@meo-no/shared';

interface Props {
  type: CardType;
  className?: string;
}

/**
 * High-contrast 12x12 bespoke Pixel Art mini-icons rendered inside the top-left badge square
 * of every functional/action card so players can instantly identify any card even when fanned.
 */
export const CardMiniIcon = memo(function CardMiniIcon({
  type,
  className = 'w-5 h-5',
}: Props) {
  switch (type) {
    // Mèo Nổ: Classic bomb with glowing orange spark
    case 'EXPLODING_KITTEN':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="8" y="1" width="2" height="2" fill="#fef08a" />
          <rect x="9" y="0" width="2" height="1" fill="#f97316" />
          <rect x="7" y="2" width="1" height="2" fill="#d6d3d1" />
          <rect x="5" y="3" width="3" height="2" fill="#71717a" />
          <rect x="3" y="5" width="6" height="6" fill="#09090b" />
          <rect x="2" y="6" width="8" height="4" fill="#09090b" />
          <rect x="4" y="6" width="4" height="4" fill="#ef4444" />
          <rect x="5" y="7" width="2" height="2" fill="#fef08a" />
        </svg>
      );

    // Gỡ Bom: Emerald protective shield with bright white wrench/check core
    case 'DEFUSE':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="2" y="1" width="8" height="2" fill="#a7f3d0" />
          <rect x="2" y="3" width="8" height="4" fill="#10b981" />
          <rect x="3" y="7" width="6" height="2" fill="#10b981" />
          <rect x="4" y="9" width="4" height="1" fill="#059669" />
          <rect x="5" y="10" width="2" height="1" fill="#059669" />
          <rect x="3" y="5" width="2" height="2" fill="#ffffff" />
          <rect x="5" y="6" width="2" height="2" fill="#ffffff" />
          <rect x="7" y="4" width="2" height="2" fill="#ffffff" />
        </svg>
      );

    // ĐÉO! (NOPE): Bold crisp STOP X emblem
    case 'NOPE':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="1" y="1" width="3" height="3" fill="#ffffff" />
          <rect x="8" y="1" width="3" height="3" fill="#ffffff" />
          <rect x="3" y="3" width="6" height="6" fill="#ffffff" />
          <rect x="4" y="4" width="4" height="4" fill="#93c5fd" />
          <rect x="1" y="8" width="3" height="3" fill="#ffffff" />
          <rect x="8" y="8" width="3" height="3" fill="#ffffff" />
          <rect x="5" y="5" width="2" height="2" fill="#ffffff" />
        </svg>
      );

    // Tấn Công: Crossed bright silver swords with gold crossguards
    case 'ATTACK':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="1" y="1" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="1" width="2" height="2" fill="#ffffff" />
          <rect x="3" y="3" width="2" height="2" fill="#e2e8f0" />
          <rect x="7" y="3" width="2" height="2" fill="#e2e8f0" />
          <rect x="5" y="5" width="2" height="2" fill="#ffffff" />
          <rect x="3" y="7" width="2" height="2" fill="#facc15" />
          <rect x="7" y="7" width="2" height="2" fill="#facc15" />
          <rect x="1" y="9" width="2" height="2" fill="#f59e0b" />
          <rect x="9" y="9" width="2" height="2" fill="#f59e0b" />
        </svg>
      );

    // Tự Vả (SELF_ATTACK): Looping downward self-boomerang arrow
    case 'SELF_ATTACK':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="3" y="1" width="6" height="2" fill="#fecaca" />
          <rect x="8" y="3" width="2" height="5" fill="#fca5a5" />
          <rect x="4" y="7" width="5" height="2" fill="#ffffff" />
          <rect x="2" y="6" width="2" height="4" fill="#ffffff" />
          <rect x="4" y="9" width="2" height="2" fill="#fef08a" />
          <rect x="4" y="5" width="2" height="2" fill="#fef08a" />
        </svg>
      );

    // Phản Đòn (COUNTER): Steel reflector shield with bounce-back arrow
    case 'COUNTER':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="1" y="2" width="3" height="8" fill="#fed7aa" />
          <rect x="2" y="3" width="2" height="6" fill="#ffffff" />
          <rect x="5" y="5" width="6" height="2" fill="#fef08a" />
          <rect x="8" y="3" width="2" height="2" fill="#fef08a" />
          <rect x="8" y="7" width="2" height="2" fill="#fef08a" />
          <rect x="10" y="5" width="1" height="2" fill="#ffffff" />
        </svg>
      );

    // Bỏ Lượt (SKIP): Double fast-forward >> arrows
    case 'SKIP':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="1" y="2" width="2" height="2" fill="#ffffff" />
          <rect x="3" y="4" width="2" height="4" fill="#ffffff" />
          <rect x="1" y="8" width="2" height="2" fill="#ffffff" />
          <rect x="6" y="2" width="2" height="2" fill="#a5f3fc" />
          <rect x="8" y="4" width="2" height="4" fill="#a5f3fc" />
          <rect x="6" y="8" width="2" height="2" fill="#a5f3fc" />
        </svg>
      );

    // Đảo Chiều (REVERSE): Twin opposite horizontal arrows
    case 'REVERSE':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          {/* Top arrow pointing right */}
          <rect x="2" y="3" width="6" height="2" fill="#ffffff" />
          <rect x="7" y="1" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="3" width="2" height="2" fill="#c7d2fe" />
          <rect x="7" y="5" width="2" height="1" fill="#ffffff" />
          {/* Bottom arrow pointing left */}
          <rect x="4" y="7" width="6" height="2" fill="#c7d2fe" />
          <rect x="3" y="6" width="2" height="1" fill="#c7d2fe" />
          <rect x="1" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="3" y="9" width="2" height="2" fill="#c7d2fe" />
        </svg>
      );

    // Soi 3 (SEE_FUTURE): Eye + crisp number 3
    case 'SEE_FUTURE':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          {/* Mini eye on left */}
          <rect x="1" y="4" width="5" height="4" fill="#ffffff" />
          <rect x="2" y="3" width="3" height="6" fill="#ffffff" />
          <rect x="3" y="5" width="2" height="2" fill="#831843" />
          {/* Crisp digit 3 on right */}
          <rect x="7" y="2" width="4" height="2" fill="#fef08a" />
          <rect x="9" y="4" width="2" height="2" fill="#fef08a" />
          <rect x="7" y="5" width="4" height="2" fill="#fef08a" />
          <rect x="9" y="7" width="2" height="2" fill="#fef08a" />
          <rect x="7" y="8" width="4" height="2" fill="#fef08a" />
        </svg>
      );

    // Soi 1 (SHORT_FUTURE): Eye + crisp number 1
    case 'SHORT_FUTURE':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          {/* Mini eye on left */}
          <rect x="1" y="4" width="5" height="4" fill="#ffffff" />
          <rect x="2" y="3" width="3" height="6" fill="#ffffff" />
          <rect x="3" y="5" width="2" height="2" fill="#831843" />
          {/* Crisp digit 1 on right */}
          <rect x="8" y="2" width="2" height="8" fill="#fef08a" />
          <rect x="7" y="3" width="1" height="2" fill="#fef08a" />
          <rect x="7" y="9" width="4" height="1" fill="#fef08a" />
        </svg>
      );

    // Thao túng (ALTER_FUTURE): Arcane Hourglass with golden sands
    case 'ALTER_FUTURE':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="2" y="1" width="8" height="2" fill="#fef08a" />
          <rect x="3" y="3" width="6" height="2" fill="#f5d0fe" />
          <rect x="5" y="5" width="2" height="2" fill="#ffffff" />
          <rect x="3" y="7" width="6" height="2" fill="#f5d0fe" />
          <rect x="4" y="8" width="4" height="1" fill="#fde047" />
          <rect x="2" y="9" width="8" height="2" fill="#fef08a" />
        </svg>
      );

    // Xào Bài (SHUFFLE): Crisscrossing golden shuffle arrows
    case 'SHUFFLE':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="1" y="2" width="3" height="2" fill="#fef08a" />
          <rect x="4" y="4" width="4" height="4" fill="#ffffff" />
          <rect x="8" y="8" width="3" height="2" fill="#fef08a" />
          <rect x="1" y="8" width="3" height="2" fill="#fde047" />
          <rect x="8" y="2" width="3" height="2" fill="#fde047" />
          <rect x="9" y="1" width="2" height="4" fill="#ffffff" />
          <rect x="9" y="7" width="2" height="4" fill="#ffffff" />
        </svg>
      );

    // Xin Xỏ (FAVOR): Cute golden heart-envelope gift
    case 'FAVOR':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="1" y="3" width="10" height="7" fill="#fef3c7" />
          <rect x="2" y="4" width="8" height="5" fill="#f59e0b" />
          <rect x="3" y="4" width="2" height="2" fill="#ffffff" />
          <rect x="7" y="4" width="2" height="2" fill="#ffffff" />
          <rect x="5" y="6" width="2" height="2" fill="#ffffff" />
          <rect x="4" y="2" width="4" height="1" fill="#fde68a" />
        </svg>
      );

    // Cướp Bài (STEAL): Bandit mask with gleaming yellow eyes
    case 'STEAL':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="1" y="3" width="10" height="6" fill="#09090b" />
          <rect x="2" y="2" width="8" height="8" fill="#27272a" />
          <rect x="2" y="4" width="8" height="4" fill="#09090b" />
          <rect x="3" y="5" width="2" height="2" fill="#facc15" />
          <rect x="7" y="5" width="2" height="2" fill="#facc15" />
        </svg>
      );

    // Copy (COPIES): Twin overlapping cards
    case 'COPIES':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          {/* Back card */}
          <rect x="1" y="1" width="6" height="8" fill="#0891b2" />
          <rect x="2" y="2" width="4" height="6" fill="#67e8f9" />
          {/* Front cloned card */}
          <rect x="5" y="3" width="6" height="8" fill="#0e7490" />
          <rect x="6" y="4" width="4" height="6" fill="#ffffff" />
          <rect x="7" y="6" width="2" height="2" fill="#06b6d4" />
        </svg>
      );

    // Lock 2 (ANNOY_2): Padlock + bold digit 2
    case 'ANNOY_2':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          {/* Padlock on left */}
          <rect x="2" y="2" width="3" height="3" fill="#e2e8f0" />
          <rect x="3" y="3" width="1" height="2" fill="#18181b" />
          <rect x="1" y="5" width="5" height="5" fill="#fb7185" />
          <rect x="3" y="7" width="1" height="2" fill="#18181b" />
          {/* Bold digit 2 on right */}
          <rect x="7" y="2" width="4" height="2" fill="#ffffff" />
          <rect x="9" y="4" width="2" height="2" fill="#ffffff" />
          <rect x="7" y="5" width="4" height="2" fill="#ffffff" />
          <rect x="7" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="7" y="8" width="4" height="2" fill="#ffffff" />
        </svg>
      );

    // Lock 1 (ANNOY_1): Padlock + bold digit 1
    case 'ANNOY_1':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          {/* Padlock on left */}
          <rect x="2" y="2" width="3" height="3" fill="#e2e8f0" />
          <rect x="3" y="3" width="1" height="2" fill="#18181b" />
          <rect x="1" y="5" width="5" height="5" fill="#fb923c" />
          <rect x="3" y="7" width="1" height="2" fill="#18181b" />
          {/* Bold digit 1 on right */}
          <rect x="8" y="2" width="2" height="8" fill="#ffffff" />
          <rect x="7" y="3" width="1" height="2" fill="#ffffff" />
          <rect x="7" y="9" width="4" height="1" fill="#ffffff" />
        </svg>
      );

    // Bốc Đáy (DRAW_BOTTOM): Deck stack + arrow pulling bottom card out
    case 'DRAW_BOTTOM':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="2" y="1" width="8" height="2" fill="#d9f99d" />
          <rect x="2" y="4" width="8" height="2" fill="#bef264" />
          <rect x="5" y="6" width="2" height="3" fill="#ffffff" />
          <rect x="3" y="8" width="6" height="2" fill="#ffffff" />
          <rect x="5" y="10" width="2" height="1" fill="#ffffff" />
        </svg>
      );

    // Bốc Ngẫu Nhiên (DRAW_RANDOM): Crisp bold question mark ?
    case 'DRAW_RANDOM':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="3" y="1" width="6" height="2" fill="#ffffff" />
          <rect x="2" y="2" width="2" height="2" fill="#bbf7d0" />
          <rect x="7" y="2" width="2" height="3" fill="#ffffff" />
          <rect x="5" y="5" width="3" height="2" fill="#ffffff" />
          <rect x="5" y="7" width="2" height="1" fill="#bbf7d0" />
          <rect x="5" y="9" width="2" height="2" fill="#fef08a" />
        </svg>
      );

    // Trả Giá (BARGAIN): Imperial golden scales
    case 'BARGAIN':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="5" y="1" width="2" height="9" fill="#fef08a" />
          <rect x="2" y="3" width="8" height="1" fill="#ffffff" />
          <rect x="1" y="4" width="3" height="3" fill="#f59e0b" />
          <rect x="8" y="4" width="3" height="3" fill="#e2e8f0" />
          <rect x="3" y="10" width="6" height="1" fill="#fef08a" />
        </svg>
      );

    // Vua mèo (SUPER_CAT): Radiant 3-point royal pixel Crown
    case 'SUPER_CAT':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixel-art-crisp ${className}`}>
          <rect x="1" y="3" width="2" height="6" fill="#fde047" />
          <rect x="5" y="2" width="2" height="7" fill="#fef08a" />
          <rect x="9" y="3" width="2" height="6" fill="#fde047" />
          <rect x="1" y="5" width="10" height="4" fill="#facc15" />
          <rect x="2" y="7" width="2" height="1" fill="#e11d48" />
          <rect x="5" y="6" width="2" height="2" fill="#e11d48" />
          <rect x="8" y="7" width="2" height="1" fill="#e11d48" />
          <rect x="1" y="9" width="10" height="1" fill="#ca8a04" />
        </svg>
      );

    default:
      return null;
  }
});
