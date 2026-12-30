import { memo } from 'react';
import type { CardType } from '@meo-no/shared';

interface Props {
  type: CardType;
  className?: string;
}

/**
 * High-Density 48x48 European Fantasy Pixel Art SVGs (shapeRendering="crispEdges").
 * - Cat illustrations appear ONLY on EXPLODING_KITTEN and the 5 regular cat cards.
 * - All 19 functional/action/expansion cards feature crystal-clear, multi-tone shaded
 *   European medieval/Victorian iconic objects that immediately convey each card's effect.
 */
export const CardArt = memo(function CardArt({ type, className = 'w-20 h-20' }: Props) {
  switch (type) {
    // 1. MÈO NỔ — Panicked black cat clinging to a huge sizzling cast-iron medieval bomb amidst fireball
    case 'EXPLODING_KITTEN':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Dramatic Explosion Halo & Starburst */}
          <rect x="21" y="1" width="6" height="4" fill="#fef08a" />
          <rect x="10" y="4" width="4" height="4" fill="#f97316" />
          <rect x="36" y="4" width="5" height="5" fill="#f97316" />
          <rect x="2" y="16" width="5" height="5" fill="#ef4444" />
          <rect x="41" y="16" width="5" height="5" fill="#ef4444" />
          <rect x="5" y="29" width="4" height="4" fill="#f97316" />
          <rect x="39" y="29" width="4" height="4" fill="#f97316" />
          <rect x="8" y="10" width="32" height="28" fill="#7f1d1d" />
          <rect x="11" y="13" width="26" height="22" fill="#991b1b" />
          {/* Sizzling Curled Fuse & Bright Sparks */}
          <rect x="28" y="9" width="4" height="3" fill="#d6d3d1" />
          <rect x="31" y="6" width="4" height="3" fill="#a8a29e" />
          <rect x="34" y="3" width="6" height="6" fill="#f97316" />
          <rect x="35" y="4" width="4" height="4" fill="#fef08a" />
          <rect x="38" y="2" width="3" height="3" fill="#ffffff" />
          <rect x="41" y="6" width="2" height="2" fill="#fef08a" />
          {/* Giant Cast-Iron Medieval Bomb */}
          <rect x="15" y="22" width="18" height="21" fill="#09090b" />
          <rect x="12" y="25" width="24" height="15" fill="#09090b" />
          <rect x="17" y="24" width="14" height="17" fill="#18181b" />
          <rect x="14" y="27" width="20" height="11" fill="#27272a" />
          {/* Bomb Neck Collar */}
          <rect x="20" y="19" width="8" height="4" fill="#3f3f46" />
          <rect x="21" y="20" width="6" height="2" fill="#71717a" />
          {/* Specular Shine & Glowing Molten Hazard Core */}
          <rect x="16" y="27" width="4" height="4" fill="#52525b" />
          <rect x="17" y="28" width="2" height="2" fill="#a1a1aa" />
          <rect x="20" y="31" width="8" height="6" fill="#dc2626" />
          <rect x="21" y="32" width="6" height="4" fill="#f97316" />
          <rect x="22" y="33" width="4" height="2" fill="#fef08a" />
          {/* Frantic Mischievous Black Cat Peeking Over Bomb */}
          <rect x="12" y="7" width="5" height="6" fill="#09090b" />
          <rect x="31" y="7" width="5" height="6" fill="#09090b" />
          <rect x="13" y="9" width="3" height="3" fill="#ef4444" />
          <rect x="32" y="9" width="3" height="3" fill="#ef4444" />
          <rect x="11" y="12" width="26" height="12" fill="#09090b" />
          <rect x="13" y="13" width="22" height="10" fill="#18181b" />
          <rect x="14" y="14" width="20" height="8" fill="#27272a" />
          {/* Wild Glowing Golden Cat Eyes */}
          <rect x="15" y="15" width="5" height="5" fill="#fef08a" />
          <rect x="28" y="15" width="5" height="5" fill="#fef08a" />
          <rect x="17" y="16" width="2" height="3" fill="#dc2626" />
          <rect x="29" y="16" width="2" height="3" fill="#dc2626" />
          <rect x="16" y="16" width="1" height="1" fill="#ffffff" />
          <rect x="28" y="16" width="1" height="1" fill="#ffffff" />
          {/* Screaming Mouth & Clinging Paws */}
          <rect x="21" y="20" width="6" height="3" fill="#fb7185" />
          <rect x="22" y="20" width="1" height="1" fill="#ffffff" />
          <rect x="25" y="20" width="1" height="1" fill="#ffffff" />
          <rect x="9" y="26" width="5" height="6" fill="#09090b" />
          <rect x="10" y="27" width="3" height="4" fill="#27272a" />
          <rect x="34" y="26" width="5" height="6" fill="#09090b" />
          <rect x="35" y="27" width="3" height="4" fill="#27272a" />
        </svg>
      );

    // 2. GỠ BOM — Forged medieval iron wire-cutters snipping a sizzling bomb fuse (NO CAT)
    case 'DEFUSE':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Emerald Protective Glow Backing */}
          <rect x="8" y="8" width="32" height="32" fill="#064e3b" />
          <rect x="10" y="10" width="28" height="28" fill="#047857" />
          <rect x="13" y="13" width="22" height="22" fill="#059669" />
          {/* Lower Bomb Sphere (Safe / Disarmed) */}
          <rect x="9" y="27" width="16" height="16" fill="#09090b" />
          <rect x="7" y="30" width="20" height="10" fill="#09090b" />
          <rect x="10" y="29" width="14" height="12" fill="#18181b" />
          <rect x="9" y="31" width="16" height="8" fill="#27272a" />
          <rect x="11" y="31" width="3" height="3" fill="#71717a" />
          <rect x="14" y="24" width="6" height="4" fill="#52525b" />
          <rect x="15" y="25" width="4" height="2" fill="#a1a1aa" />
          {/* Red Fuse Wire Being Snipped Cleanly in Half! */}
          <rect x="16" y="18" width="3" height="6" fill="#ef4444" />
          <rect x="18" y="16" width="5" height="3" fill="#ef4444" />
          {/* Severed upper tip flying away with extinguished smoke */}
          <rect x="27" y="9" width="5" height="3" fill="#fca5a5" />
          <rect x="31" y="7" width="4" height="3" fill="#d6d3d1" />
          <rect x="34" y="4" width="3" height="3" fill="#94a3b8" />
          {/* Bright Emerald Snip Flash at Cut Point */}
          <rect x="22" y="13" width="6" height="6" fill="#6ee7b7" />
          <rect x="23" y="14" width="4" height="4" fill="#fef08a" />
          <rect x="24" y="15" width="2" height="2" fill="#ffffff" />
          {/* Heavy Forged Steel Pliers / Wire-Cutters (Diagonal) */}
          {/* Steel Jaws */}
          <rect x="19" y="11" width="5" height="4" fill="#0f172a" />
          <rect x="20" y="12" width="4" height="2" fill="#e2e8f0" />
          <rect x="22" y="18" width="5" height="4" fill="#0f172a" />
          <rect x="23" y="19" width="4" height="2" fill="#cbd5e1" />
          {/* Pivot Joint Bolt */}
          <rect x="26" y="16" width="6" height="6" fill="#0f172a" />
          <rect x="27" y="17" width="4" height="4" fill="#94a3b8" />
          <rect x="28" y="18" width="2" height="2" fill="#fef08a" />
          {/* Upper Insulated Emerald-Gold Handle */}
          <rect x="31" y="15" width="12" height="4" fill="#09090b" />
          <rect x="32" y="16" width="10" height="2" fill="#34d399" />
          <rect x="34" y="16" width="6" height="1" fill="#a7f3d0" />
          {/* Lower Insulated Emerald-Gold Handle */}
          <rect x="30" y="22" width="5" height="4" fill="#09090b" />
          <rect x="33" y="25" width="6" height="5" fill="#09090b" />
          <rect x="37" y="29" width="6" height="6" fill="#09090b" />
          <rect x="31" y="23" width="4" height="2" fill="#34d399" />
          <rect x="34" y="26" width="4" height="3" fill="#10b981" />
          <rect x="38" y="30" width="4" height="4" fill="#34d399" />
          {/* Crisp Green Safety Sparkles */}
          <rect x="8" y="11" width="3" height="3" fill="#a7f3d0" />
          <rect x="38" y="39" width="3" height="3" fill="#fef08a" />
        </svg>
      );

    // 3. KHÔNG ĐÂU! — Ornate royal heraldic STOP seal with raised armored white gauntlet palm (NO CAT)
    case 'NOPE':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Royal Gold-Trimmed Octagonal Crest */}
          <rect x="13" y="3" width="22" height="42" fill="#09090b" />
          <rect x="8" y="8" width="32" height="32" fill="#09090b" />
          <rect x="4" y="13" width="40" height="22" fill="#09090b" />
          <rect x="14" y="5" width="20" height="38" fill="#facc15" />
          <rect x="9" y="10" width="30" height="28" fill="#facc15" />
          <rect x="6" y="14" width="36" height="20" fill="#facc15" />
          {/* Deep Royal Cobalt Interior */}
          <rect x="15" y="7" width="18" height="34" fill="#1d4ed8" />
          <rect x="11" y="11" width="26" height="26" fill="#1e40af" />
          <rect x="8" y="15" width="32" height="18" fill="#1d4ed8" />
          <rect x="12" y="12" width="24" height="24" fill="#2563eb" />
          {/* Bold Raised White Armored Gauntlet STOP Hand */}
          {/* Outline */}
          <rect x="15" y="10" width="4" height="14" fill="#09090b" />
          <rect x="20" y="8" width="4" height="16" fill="#09090b" />
          <rect x="25" y="9" width="4" height="15" fill="#09090b" />
          <rect x="30" y="13" width="4" height="12" fill="#09090b" />
          <rect x="11" y="21" width="5" height="9" fill="#09090b" />
          <rect x="14" y="22" width="20" height="14" fill="#09090b" />
          <rect x="16" y="35" width="16" height="6" fill="#09090b" />
          {/* Fingers (Crisp Ivory Steel) */}
          <rect x="16" y="11" width="2" height="12" fill="#f8fafc" />
          <rect x="21" y="9" width="2" height="14" fill="#ffffff" />
          <rect x="26" y="10" width="2" height="13" fill="#ffffff" />
          <rect x="31" y="14" width="2" height="10" fill="#e2e8f0" />
          {/* Thumb */}
          <rect x="12" y="22" width="3" height="6" fill="#f8fafc" />
          {/* Palm Plate & Shading */}
          <rect x="15" y="23" width="18" height="12" fill="#e2e8f0" />
          <rect x="16" y="24" width="15" height="9" fill="#ffffff" />
          <rect x="18" y="31" width="12" height="3" fill="#cbd5e1" />
          {/* Royal Gold Wrist Cuff */}
          <rect x="17" y="36" width="14" height="4" fill="#facc15" />
          <rect x="19" y="37" width="10" height="2" fill="#fef08a" />
          {/* Crimson Prohibition Cross Mark on Palm */}
          <rect x="20" y="25" width="2" height="2" fill="#dc2626" />
          <rect x="26" y="25" width="2" height="2" fill="#dc2626" />
          <rect x="22" y="27" width="4" height="3" fill="#ef4444" />
          <rect x="20" y="30" width="2" height="2" fill="#dc2626" />
          <rect x="26" y="30" width="2" height="2" fill="#dc2626" />
          {/* Corner Sparkles */}
          <rect x="5" y="5" width="3" height="3" fill="#93c5fd" />
          <rect x="40" y="5" width="3" height="3" fill="#93c5fd" />
          <rect x="5" y="40" width="3" height="3" fill="#fde047" />
          <rect x="40" y="40" width="3" height="3" fill="#fde047" />
        </svg>
      );

    // 4. TẤN CÔNG — Twin crossed medieval steel broadswords with gilded hilts & crimson clash sparks (NO CAT)
    case 'ATTACK':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Crimson Battle Heraldry Backdrop */}
          <rect x="10" y="8" width="28" height="32" fill="#7f1d1d" />
          <rect x="13" y="11" width="22" height="26" fill="#991b1b" />
          {/* Sword 1 (Top-Left to Bottom-Right) */}
          <rect x="5" y="5" width="6" height="6" fill="#09090b" />
          <rect x="8" y="8" width="6" height="6" fill="#09090b" />
          <rect x="11" y="11" width="7" height="7" fill="#09090b" />
          <rect x="15" y="15" width="7" height="7" fill="#09090b" />
          <rect x="19" y="19" width="8" height="8" fill="#09090b" />
          <rect x="24" y="24" width="7" height="7" fill="#09090b" />
          <rect x="28" y="28" width="7" height="7" fill="#09090b" />
          {/* Blade 1 Steel + Bright Edge Highlight */}
          <rect x="6" y="6" width="4" height="4" fill="#ffffff" />
          <rect x="9" y="9" width="4" height="4" fill="#f8fafc" />
          <rect x="12" y="12" width="5" height="5" fill="#e2e8f0" />
          <rect x="16" y="16" width="5" height="5" fill="#cbd5e1" />
          <rect x="20" y="20" width="6" height="6" fill="#e2e8f0" />
          <rect x="25" y="25" width="5" height="5" fill="#cbd5e1" />
          <rect x="29" y="29" width="4" height="4" fill="#94a3b8" />
          <rect x="10" y="9" width="2" height="2" fill="#ffffff" />
          <rect x="14" y="13" width="2" height="2" fill="#ffffff" />
          <rect x="18" y="17" width="2" height="2" fill="#ffffff" />
          {/* Sword 2 (Top-Right to Bottom-Left) */}
          <rect x="37" y="5" width="6" height="6" fill="#09090b" />
          <rect x="34" y="8" width="6" height="6" fill="#09090b" />
          <rect x="30" y="11" width="7" height="7" fill="#09090b" />
          <rect x="26" y="15" width="7" height="7" fill="#09090b" />
          <rect x="21" y="19" width="8" height="8" fill="#09090b" />
          <rect x="17" y="24" width="7" height="7" fill="#09090b" />
          <rect x="13" y="28" width="7" height="7" fill="#09090b" />
          {/* Blade 2 Steel + Bright Edge Highlight */}
          <rect x="38" y="6" width="4" height="4" fill="#ffffff" />
          <rect x="35" y="9" width="4" height="4" fill="#f8fafc" />
          <rect x="31" y="12" width="5" height="5" fill="#e2e8f0" />
          <rect x="27" y="16" width="5" height="5" fill="#f8fafc" />
          <rect x="22" y="20" width="6" height="6" fill="#ffffff" />
          <rect x="18" y="25" width="5" height="5" fill="#e2e8f0" />
          <rect x="14" y="29" width="5" height="4" fill="#cbd5e1" />
          {/* Ornate Gilded Crossguards */}
          {/* Bottom-Right Guard */}
          <rect x="29" y="34" width="10" height="4" fill="#09090b" />
          <rect x="34" y="29" width="4" height="10" fill="#09090b" />
          <rect x="30" y="35" width="8" height="2" fill="#facc15" />
          <rect x="35" y="30" width="2" height="8" fill="#fef08a" />
          {/* Bottom-Right Grip & Ruby Pommel */}
          <rect x="36" y="36" width="5" height="5" fill="#78350f" />
          <rect x="39" y="39" width="5" height="5" fill="#09090b" />
          <rect x="40" y="40" width="3" height="3" fill="#facc15" />
          <rect x="41" y="41" width="1" height="1" fill="#ef4444" />
          {/* Bottom-Left Guard */}
          <rect x="9" y="34" width="10" height="4" fill="#09090b" />
          <rect x="10" y="29" width="4" height="10" fill="#09090b" />
          <rect x="10" y="35" width="8" height="2" fill="#facc15" />
          <rect x="11" y="30" width="2" height="8" fill="#fef08a" />
          {/* Bottom-Left Grip & Ruby Pommel */}
          <rect x="7" y="36" width="5" height="5" fill="#78350f" />
          <rect x="4" y="39" width="5" height="5" fill="#09090b" />
          <rect x="5" y="40" width="3" height="3" fill="#facc15" />
          <rect x="6" y="41" width="1" height="1" fill="#ef4444" />
          {/* Center Clash Sparks */}
          <rect x="22" y="12" width="4" height="4" fill="#fef08a" />
          <rect x="23" y="8" width="2" height="3" fill="#ffffff" />
          <rect x="22" y="30" width="4" height="4" fill="#fde047" />
          <rect x="4" y="21" width="4" height="2" fill="#fca5a5" />
          <rect x="40" y="21" width="4" height="2" fill="#fca5a5" />
        </svg>
      );

    // 5. BỎ LƯỢT — Winged swift-wind emblem & bold twin cyan-gold fast-forward chevrons (NO CAT)
    case 'SKIP':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Wind Speed Streams */}
          <rect x="2" y="11" width="11" height="2" fill="#a5f3fc" />
          <rect x="4" y="18" width="8" height="2" fill="#67e8f9" />
          <rect x="2" y="28" width="10" height="2" fill="#67e8f9" />
          <rect x="5" y="35" width="9" height="2" fill="#a5f3fc" />
          {/* Angelic Golden-White Speed Wing atop */}
          <rect x="12" y="5" width="22" height="4" fill="#09090b" />
          <rect x="15" y="8" width="18" height="4" fill="#09090b" />
          <rect x="13" y="6" width="19" height="2" fill="#ffffff" />
          <rect x="16" y="9" width="15" height="2" fill="#e0f2fe" />
          <rect x="28" y="6" width="5" height="3" fill="#fef08a" />
          {/* First Bold Fast-Forward Chevron (Left) */}
          <rect x="10" y="14" width="6" height="4" fill="#09090b" />
          <rect x="13" y="17" width="7" height="4" fill="#09090b" />
          <rect x="16" y="20" width="8" height="8" fill="#09090b" />
          <rect x="13" y="27" width="7" height="4" fill="#09090b" />
          <rect x="10" y="30" width="6" height="4" fill="#09090b" />
          <rect x="11" y="15" width="4" height="3" fill="#fef08a" />
          <rect x="14" y="18" width="5" height="3" fill="#facc15" />
          <rect x="17" y="21" width="6" height="6" fill="#fef08a" />
          <rect x="14" y="27" width="5" height="3" fill="#eab308" />
          <rect x="11" y="30" width="4" height="3" fill="#ca8a04" />
          {/* Second Bold Fast-Forward Chevron (Right — Larger) */}
          <rect x="24" y="12" width="7" height="4" fill="#09090b" />
          <rect x="28" y="15" width="8" height="4" fill="#09090b" />
          <rect x="32" y="18" width="9" height="12" fill="#09090b" />
          <rect x="28" y="29" width="8" height="4" fill="#09090b" />
          <rect x="24" y="32" width="7" height="4" fill="#09090b" />
          <rect x="25" y="13" width="5" height="3" fill="#ffffff" />
          <rect x="29" y="16" width="6" height="3" fill="#a5f3fc" />
          <rect x="33" y="19" width="7" height="10" fill="#22d3ee" />
          <rect x="35" y="21" width="4" height="6" fill="#ffffff" />
          <rect x="29" y="29" width="6" height="3" fill="#06b6d4" />
          <rect x="25" y="32" width="5" height="3" fill="#0891b2" />
          {/* Bottom Motion Sparkle */}
          <rect x="20" y="39" width="16" height="3" fill="#67e8f9" />
          <rect x="38" y="38" width="4" height="4" fill="#fef08a" />
        </svg>
      );

    // 6. XIN XỎ — Upturned European plumed velvet hat receiving a gleaming golden card (NO CAT)
    case 'FAVOR':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Radiant Golden Card Descending into Hat */}
          <rect x="17" y="4" width="14" height="19" fill="#09090b" />
          <rect x="18" y="5" width="12" height="17" fill="#fef08a" />
          <rect x="20" y="7" width="8" height="13" fill="#f59e0b" />
          <rect x="22" y="10" width="4" height="7" fill="#fef9c3" />
          {/* Downward Golden Receiving Arrow */}
          <rect x="22" y="24" width="4" height="4" fill="#fef08a" />
          <rect x="19" y="26" width="10" height="2" fill="#fde047" />
          <rect x="21" y="28" width="6" height="2" fill="#facc15" />
          {/* Sparkles of Gratitude */}
          <rect x="9" y="7" width="3" height="3" fill="#fef08a" />
          <rect x="36" y="9" width="3" height="3" fill="#fef08a" />
          <rect x="12" y="16" width="2" height="2" fill="#fde68a" />
          <rect x="35" y="18" width="2" height="2" fill="#fde68a" />
          {/* Upturned European Velvet Cavalier Hat */}
          {/* Plumed White-Gold Feather */}
          <rect x="34" y="22" width="9" height="4" fill="#09090b" />
          <rect x="36" y="20" width="8" height="3" fill="#09090b" />
          <rect x="35" y="23" width="7" height="2" fill="#fef9c3" />
          <rect x="37" y="21" width="6" height="2" fill="#ffffff" />
          {/* Wide Velvet Brim */}
          <rect x="5" y="29" width="38" height="6" fill="#09090b" />
          <rect x="6" y="30" width="36" height="4" fill="#78350f" />
          <rect x="8" y="31" width="32" height="2" fill="#b45309" />
          {/* Deep Velvet Crown Bowl */}
          <rect x="11" y="34" width="26" height="10" fill="#09090b" />
          <rect x="12" y="35" width="24" height="8" fill="#451a03" />
          <rect x="14" y="36" width="20" height="6" fill="#78350f" />
          {/* Gold Satin Ribbon & Buckle */}
          <rect x="12" y="35" width="24" height="3" fill="#facc15" />
          <rect x="21" y="34" width="6" height="5" fill="#fef08a" />
          <rect x="22" y="35" width="4" height="3" fill="#92400e" />
        </svg>
      );

    // 7. XÀO BÀI — Dynamic fanned European playing cards riffle-shuffling mid-air (NO CAT)
    case 'SHUFFLE':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Top Swirling Golden Shuffle Arrow */}
          <rect x="14" y="4" width="18" height="3" fill="#fef08a" />
          <rect x="29" y="2" width="3" height="7" fill="#fef08a" />
          <rect x="32" y="3" width="3" height="5" fill="#facc15" />
          <rect x="35" y="4" width="2" height="3" fill="#ffffff" />
          {/* Left Fanned Card Stack (Ruby Back) */}
          <rect x="4" y="13" width="14" height="20" fill="#09090b" />
          <rect x="5" y="14" width="12" height="18" fill="#fef3c7" />
          <rect x="7" y="16" width="8" height="14" fill="#dc2626" />
          <rect x="10" y="21" width="2" height="4" fill="#fef08a" />
          {/* Right Fanned Card Stack (Royal Blue Back) */}
          <rect x="30" y="13" width="14" height="20" fill="#09090b" />
          <rect x="31" y="14" width="12" height="18" fill="#fef3c7" />
          <rect x="33" y="16" width="8" height="14" fill="#2563eb" />
          <rect x="36" y="21" width="2" height="4" fill="#fef08a" />
          {/* Center Interleaving Riffle Bridge Cards */}
          <rect x="13" y="10" width="14" height="20" fill="#09090b" />
          <rect x="14" y="11" width="12" height="18" fill="#ffffff" />
          <rect x="16" y="13" width="3" height="3" fill="#dc2626" />
          <rect x="19" y="18" width="4" height="5" fill="#dc2626" />
          <rect x="21" y="16" width="14" height="21" fill="#09090b" />
          <rect x="22" y="17" width="12" height="19" fill="#fefce8" />
          <rect x="24" y="19" width="3" height="3" fill="#18181b" />
          <rect x="26" y="24" width="4" height="5" fill="#18181b" />
          <rect x="25" y="26" width="6" height="2" fill="#18181b" />
          {/* Bottom Swirling Golden Shuffle Arrow */}
          <rect x="16" y="41" width="18" height="3" fill="#fde047" />
          <rect x="16" y="39" width="3" height="7" fill="#fef08a" />
          <rect x="13" y="40" width="3" height="5" fill="#facc15" />
          <rect x="11" y="41" width="2" height="3" fill="#ffffff" />
        </svg>
      );

    // 8. NHÌN TƯƠNG LAI — Ornate baroque golden stand holding luminous crystal ball + 3 destiny cards (NO CAT)
    case 'SEE_FUTURE':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* 3 Floating Miniature Destiny Cards Arcing Above */}
          {/* Card 1 */}
          <rect x="6" y="6" width="8" height="11" fill="#09090b" />
          <rect x="7" y="7" width="6" height="9" fill="#fdf2f8" />
          <rect x="9" y="10" width="2" height="3" fill="#ec4899" />
          {/* Card 2 (Center Top) */}
          <rect x="20" y="2" width="8" height="11" fill="#09090b" />
          <rect x="21" y="3" width="6" height="9" fill="#fef08a" />
          <rect x="23" y="6" width="2" height="3" fill="#db2777" />
          {/* Card 3 */}
          <rect x="34" y="6" width="8" height="11" fill="#09090b" />
          <rect x="35" y="7" width="6" height="9" fill="#fdf2f8" />
          <rect x="37" y="10" width="2" height="3" fill="#ec4899" />
          {/* Large Luminous Rose-Pink Crystal Ball */}
          <rect x="15" y="14" width="18" height="22" fill="#09090b" />
          <rect x="12" y="17" width="24" height="16" fill="#09090b" />
          <rect x="16" y="16" width="16" height="18" fill="#db2777" />
          <rect x="14" y="18" width="20" height="14" fill="#ec4899" />
          <rect x="16" y="18" width="14" height="11" fill="#f472b6" />
          {/* Glass Specular Reflections */}
          <rect x="16" y="18" width="5" height="3" fill="#fdf2f8" />
          <rect x="15" y="20" width="3" height="3" fill="#fbcfe8" />
          {/* Glowing Oracle All-Seeing Eye Inside Crystal Ball */}
          <rect x="17" y="24" width="14" height="4" fill="#fdf2f8" />
          <rect x="19" y="23" width="10" height="6" fill="#ffffff" />
          <rect x="21" y="23" width="6" height="6" fill="#9d174d" />
          <rect x="22" y="24" width="4" height="4" fill="#fef08a" />
          <rect x="23" y="25" width="2" height="2" fill="#18181b" />
          {/* Ornate Baroque Gold Claw Pedestal */}
          <rect x="14" y="34" width="20" height="4" fill="#09090b" />
          <rect x="15" y="35" width="18" height="2" fill="#facc15" />
          <rect x="18" y="37" width="12" height="4" fill="#ca8a04" />
          <rect x="11" y="40" width="26" height="5" fill="#09090b" />
          <rect x="12" y="41" width="24" height="3" fill="#eab308" />
          <rect x="15" y="41" width="18" height="1" fill="#fef08a" />
        </svg>
      );

    // 9. MÈO TACO — Chubby European-mustached cat tucked inside a loaded golden taco (CAT)
    case 'CAT_TACO':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Tabby Cat Ears & Head */}
          <rect x="13" y="5" width="6" height="7" fill="#09090b" />
          <rect x="29" y="5" width="6" height="7" fill="#09090b" />
          <rect x="14" y="6" width="4" height="5" fill="#d97706" />
          <rect x="30" y="6" width="4" height="5" fill="#d97706" />
          <rect x="15" y="8" width="2" height="3" fill="#fda4af" />
          <rect x="31" y="8" width="2" height="3" fill="#fda4af" />
          <rect x="12" y="10" width="24" height="15" fill="#09090b" />
          <rect x="13" y="11" width="22" height="13" fill="#f59e0b" />
          <rect x="15" y="12" width="18" height="11" fill="#fbbf24" />
          {/* Tabby forehead stripes */}
          <rect x="22" y="11" width="4" height="3" fill="#b45309" />
          <rect x="19" y="11" width="2" height="2" fill="#b45309" />
          <rect x="27" y="11" width="2" height="2" fill="#b45309" />
          {/* Glossy Cat Eyes & Curled European Mustache */}
          <rect x="17" y="15" width="3" height="4" fill="#18181b" />
          <rect x="28" y="15" width="3" height="4" fill="#18181b" />
          <rect x="17" y="15" width="1" height="1" fill="#ffffff" />
          <rect x="28" y="15" width="1" height="1" fill="#ffffff" />
          <rect x="23" y="18" width="2" height="1" fill="#fb7185" />
          <rect x="19" y="20" width="10" height="2" fill="#451a03" />
          <rect x="16" y="19" width="3" height="2" fill="#451a03" />
          <rect x="29" y="19" width="3" height="2" fill="#451a03" />
          {/* Fresh Lettuce, Diced Tomato & Cheese Layer */}
          <rect x="6" y="22" width="36" height="5" fill="#15803d" />
          <rect x="8" y="23" width="32" height="4" fill="#22c55e" />
          <rect x="11" y="22" width="5" height="3" fill="#ef4444" />
          <rect x="22" y="23" width="5" height="3" fill="#fef08a" />
          <rect x="32" y="22" width="5" height="3" fill="#ef4444" />
          {/* Crunchy Golden Taco Shell */}
          <rect x="4" y="26" width="40" height="12" fill="#09090b" />
          <rect x="7" y="37" width="34" height="6" fill="#09090b" />
          <rect x="5" y="27" width="38" height="10" fill="#eab308" />
          <rect x="8" y="36" width="32" height="5" fill="#ca8a04" />
          <rect x="7" y="28" width="34" height="3" fill="#fde047" />
          {/* Toasted Shell Specks */}
          <rect x="11" y="31" width="3" height="2" fill="#a16207" />
          <rect x="21" y="34" width="3" height="2" fill="#a16207" />
          <rect x="33" y="30" width="3" height="2" fill="#a16207" />
          <rect x="27" y="37" width="3" height="2" fill="#854d0e" />
        </svg>
      );

    // 10. MÈO DƯA HẤU — Cheerful cat wearing striped watermelon helm over juicy slice (CAT)
    case 'CAT_MELON':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Striped Watermelon Knight Helm */}
          <rect x="12" y="4" width="24" height="8" fill="#09090b" />
          <rect x="8" y="9" width="32" height="12" fill="#09090b" />
          <rect x="13" y="5" width="22" height="7" fill="#15803d" />
          <rect x="9" y="10" width="30" height="10" fill="#16a34a" />
          {/* Dark Melon Stripes */}
          <rect x="15" y="6" width="3" height="10" fill="#052e16" />
          <rect x="22" y="5" width="4" height="11" fill="#052e16" />
          <rect x="30" y="6" width="3" height="10" fill="#052e16" />
          {/* Cute Cream Cat Face Inside Helm */}
          <rect x="13" y="15" width="22" height="12" fill="#fef3c7" />
          <rect x="15" y="16" width="18" height="10" fill="#fffbeb" />
          <rect x="16" y="18" width="3" height="3" fill="#18181b" />
          <rect x="29" y="18" width="3" height="3" fill="#18181b" />
          <rect x="16" y="18" width="1" height="1" fill="#ffffff" />
          <rect x="29" y="18" width="1" height="1" fill="#ffffff" />
          <rect x="14" y="21" width="3" height="2" fill="#fda4af" />
          <rect x="31" y="21" width="3" height="2" fill="#fda4af" />
          <rect x="23" y="21" width="2" height="1" fill="#fb7185" />
          <rect x="21" y="23" width="6" height="2" fill="#18181b" />
          {/* Juicy Crimson Watermelon Wedge */}
          <rect x="6" y="26" width="36" height="10" fill="#09090b" />
          <rect x="9" y="35" width="30" height="6" fill="#09090b" />
          <rect x="13" y="40" width="22" height="4" fill="#09090b" />
          <rect x="7" y="27" width="34" height="8" fill="#ef4444" />
          <rect x="10" y="34" width="28" height="4" fill="#dc2626" />
          {/* Glossy Black Seeds */}
          <rect x="14" y="29" width="2" height="3" fill="#18181b" />
          <rect x="23" y="31" width="2" height="3" fill="#18181b" />
          <rect x="32" y="29" width="2" height="3" fill="#18181b" />
          {/* Crisp Pale Rind & Green Outer Crust */}
          <rect x="10" y="37" width="28" height="3" fill="#dcfce7" />
          <rect x="14" y="40" width="20" height="3" fill="#16a34a" />
        </svg>
      );

    // 11. MÈO KHOAI TÂY — Cozy chunky rustic potato-cat with warm shading & rosy cheeks (CAT)
    case 'CAT_POTATO':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Cute Potato Cat Ears */}
          <rect x="11" y="5" width="7" height="7" fill="#09090b" />
          <rect x="30" y="5" width="7" height="7" fill="#09090b" />
          <rect x="12" y="6" width="5" height="5" fill="#92400e" />
          <rect x="31" y="6" width="5" height="5" fill="#92400e" />
          <rect x="13" y="8" width="3" height="3" fill="#d97706" />
          <rect x="32" y="8" width="3" height="3" fill="#d97706" />
          {/* Chunky Lumpy Potato Body */}
          <rect x="9" y="10" width="30" height="29" fill="#09090b" />
          <rect x="6" y="15" width="36" height="20" fill="#09090b" />
          <rect x="10" y="11" width="28" height="27" fill="#b45309" />
          <rect x="7" y="16" width="34" height="18" fill="#d97706" />
          <rect x="11" y="13" width="26" height="23" fill="#d97706" />
          {/* Warm Highlight Patch */}
          <rect x="12" y="13" width="10" height="6" fill="#f59e0b" />
          <rect x="14" y="14" width="5" height="3" fill="#fbbf24" />
          {/* Adorable Derpy Cat Face */}
          <rect x="14" y="19" width="5" height="5" fill="#18181b" />
          <rect x="29" y="19" width="5" height="5" fill="#18181b" />
          <rect x="15" y="20" width="2" height="2" fill="#ffffff" />
          <rect x="30" y="20" width="2" height="2" fill="#ffffff" />
          <rect x="11" y="24" width="4" height="2" fill="#fb7185" />
          <rect x="33" y="24" width="4" height="2" fill="#fb7185" />
          <rect x="22" y="23" width="4" height="2" fill="#451a03" />
          <rect x="20" y="25" width="8" height="2" fill="#451a03" />
          {/* Potato Dimples & Stubby Paws */}
          <rect x="12" y="31" width="4" height="3" fill="#92400e" />
          <rect x="31" y="30" width="4" height="3" fill="#92400e" />
          <rect x="22" y="33" width="3" height="2" fill="#92400e" />
          <rect x="14" y="39" width="7" height="4" fill="#09090b" />
          <rect x="27" y="39" width="7" height="4" fill="#09090b" />
          <rect x="15" y="39" width="5" height="3" fill="#78350f" />
          <rect x="28" y="39" width="5" height="3" fill="#78350f" />
        </svg>
      );

    // 12. MÈO RÂU DÊ — Aristocratic European Count Cat with crimson velvet beret, monocle & grand beard (CAT)
    case 'CAT_BEARD':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Crimson Velvet Beret & Gold Tassel */}
          <rect x="21" y="2" width="6" height="4" fill="#facc15" />
          <rect x="11" y="5" width="26" height="7" fill="#09090b" />
          <rect x="8" y="9" width="32" height="5" fill="#09090b" />
          <rect x="12" y="6" width="24" height="5" fill="#991b1b" />
          <rect x="9" y="10" width="30" height="3" fill="#b91c1c" />
          <rect x="14" y="7" width="16" height="2" fill="#dc2626" />
          {/* Noble Slate-Grey Cat Head */}
          <rect x="11" y="13" width="26" height="14" fill="#09090b" />
          <rect x="12" y="14" width="24" height="12" fill="#475569" />
          <rect x="14" y="15" width="20" height="10" fill="#64748b" />
          {/* Left Stern Eye */}
          <rect x="15" y="18" width="4" height="3" fill="#ffffff" />
          <rect x="17" y="18" width="2" height="3" fill="#0f172a" />
          {/* Right Golden Monocle + Chain */}
          <rect x="27" y="16" width="7" height="7" fill="#facc15" />
          <rect x="28" y="17" width="5" height="5" fill="#bae6fd" />
          <rect x="29" y="18" width="2" height="2" fill="#0f172a" />
          <rect x="33" y="23" width="2" height="7" fill="#facc15" />
          {/* Grand Layered Silver-White European Beard */}
          <rect x="9" y="25" width="30" height="10" fill="#09090b" />
          <rect x="12" y="34" width="24" height="7" fill="#09090b" />
          <rect x="17" y="40" width="14" height="5" fill="#09090b" />
          <rect x="10" y="26" width="28" height="8" fill="#cbd5e1" />
          <rect x="13" y="27" width="22" height="12" fill="#f1f5f9" />
          <rect x="18" y="39" width="12" height="5" fill="#e2e8f0" />
          <rect x="21" y="27" width="6" height="3" fill="#334155" />
          {/* Beard shading lines */}
          <rect x="16" y="31" width="2" height="7" fill="#cbd5e1" />
          <rect x="30" y="31" width="2" height="7" fill="#cbd5e1" />
          <rect x="23" y="35" width="2" height="7" fill="#cbd5e1" />
        </svg>
      );

    // 13. MÈO CẦU VỒNG — Joyful crowned white cat soaring before a vivid 6-band rainbow (CAT)
    case 'CAT_RAINBOW':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* 6-Band Vivid Stained-Glass Rainbow Arc */}
          <rect x="3" y="11" width="22" height="4" fill="#ef4444" />
          <rect x="3" y="15" width="22" height="4" fill="#f97316" />
          <rect x="3" y="19" width="22" height="4" fill="#facc15" />
          <rect x="3" y="23" width="22" height="4" fill="#22c55e" />
          <rect x="3" y="27" width="22" height="4" fill="#3b82f6" />
          <rect x="3" y="31" width="22" height="4" fill="#8b5cf6" />
          {/* Puffy White Fairy-Tale Clouds */}
          <rect x="2" y="34" width="15" height="7" fill="#e2e8f0" />
          <rect x="4" y="32" width="11" height="7" fill="#ffffff" />
          <rect x="30" y="34" width="16" height="7" fill="#e2e8f0" />
          <rect x="32" y="32" width="12" height="7" fill="#ffffff" />
          {/* Golden Royal Crown */}
          <rect x="25" y="4" width="14" height="6" fill="#09090b" />
          <rect x="26" y="5" width="12" height="4" fill="#facc15" />
          <rect x="26" y="3" width="2" height="3" fill="#fef08a" />
          <rect x="31" y="2" width="2" height="4" fill="#fef08a" />
          <rect x="36" y="3" width="2" height="3" fill="#fef08a" />
          <rect x="31" y="6" width="2" height="2" fill="#ef4444" />
          {/* Joyful Crowned Cat */}
          <rect x="21" y="10" width="5" height="6" fill="#09090b" />
          <rect x="38" y="10" width="5" height="6" fill="#09090b" />
          <rect x="22" y="11" width="3" height="4" fill="#818cf8" />
          <rect x="39" y="11" width="3" height="4" fill="#818cf8" />
          <rect x="20" y="14" width="24" height="19" fill="#09090b" />
          <rect x="21" y="15" width="22" height="17" fill="#818cf8" />
          <rect x="23" y="16" width="18" height="15" fill="#ffffff" />
          {/* Happy Sparkling Eyes & Smile */}
          <rect x="25" y="20" width="3" height="4" fill="#1e1b4b" />
          <rect x="36" y="20" width="3" height="4" fill="#1e1b4b" />
          <rect x="25" y="20" width="1" height="1" fill="#ffffff" />
          <rect x="36" y="20" width="1" height="1" fill="#ffffff" />
          <rect x="23" y="25" width="3" height="2" fill="#f9a8d4" />
          <rect x="38" y="25" width="3" height="2" fill="#f9a8d4" />
          <rect x="30" y="25" width="4" height="2" fill="#f472b6" />
        </svg>
      );

    // 14. TỰ VẢ — Curved U-turn boomerang arrow slamming back into a dented medieval knight helm (NO CAT)
    case 'SELF_ATTACK':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Spinning Dizzy Golden Stars */}
          <rect x="6" y="4" width="4" height="4" fill="#fef08a" />
          <rect x="17" y="2" width="4" height="4" fill="#facc15" />
          <rect x="29" y="4" width="4" height="4" fill="#fef08a" />
          {/* Throbbing Red Cartoon Bump on Helmet */}
          <rect x="14" y="9" width="8" height="5" fill="#09090b" />
          <rect x="15" y="10" width="6" height="4" fill="#ef4444" />
          <rect x="16" y="11" width="3" height="2" fill="#fca5a5" />
          {/* Dented Medieval Steel Knight Helmet */}
          <rect x="8" y="14" width="20" height="22" fill="#09090b" />
          <rect x="9" y="15" width="18" height="20" fill="#64748b" />
          <rect x="11" y="16" width="14" height="8" fill="#cbd5e1" />
          <rect x="12" y="16" width="6" height="4" fill="#f8fafc" />
          {/* Visor Slit & Dizzy X_X */}
          <rect x="10" y="24" width="16" height="6" fill="#09090b" />
          <rect x="12" y="25" width="4" height="4" fill="#fef08a" />
          <rect x="13" y="26" width="2" height="2" fill="#dc2626" />
          <rect x="20" y="25" width="4" height="4" fill="#fef08a" />
          <rect x="21" y="26" width="2" height="2" fill="#dc2626" />
          {/* Helmet Chin Plate & Shoulder Pauldron */}
          <rect x="11" y="31" width="14" height="4" fill="#94a3b8" />
          <rect x="6" y="36" width="24" height="7" fill="#09090b" />
          <rect x="7" y="37" width="22" height="5" fill="#991b1b" />
          {/* Bold Glowing Boomerang U-Turn Arrow Curving Straight Back Into Helmet! */}
          <rect x="28" y="13" width="14" height="5" fill="#09090b" />
          <rect x="37" y="17" width="6" height="17" fill="#09090b" />
          <rect x="26" y="29" width="16" height="6" fill="#09090b" />
          <rect x="29" y="14" width="12" height="3" fill="#fca5a5" />
          <rect x="38" y="16" width="4" height="16" fill="#f87171" />
          <rect x="27" y="30" width="14" height="4" fill="#fef08a" />
          {/* Impact Arrowhead + Starburst hitting helmet */}
          <rect x="23" y="27" width="5" height="10" fill="#09090b" />
          <rect x="24" y="28" width="4" height="8" fill="#fef08a" />
          <rect x="22" y="30" width="3" height="4" fill="#ffffff" />
        </svg>
      );

    // 15. PHẢN ĐÒN — Grand gilded European kite shield actively ricocheting a flaming blade straight back (NO CAT)
    case 'COUNTER':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Deflected Enemy Bolt / Flame Ricocheting Leftward */}
          <rect x="2" y="18" width="13" height="5" fill="#09090b" />
          <rect x="3" y="19" width="11" height="3" fill="#fef08a" />
          <rect x="4" y="15" width="4" height="11" fill="#facc15" />
          <rect x="2" y="19" width="4" height="3" fill="#ffffff" />
          {/* Impact Flash Sparks at Shield Face */}
          <rect x="12" y="10" width="4" height="4" fill="#fef08a" />
          <rect x="10" y="27" width="4" height="4" fill="#fde047" />
          <rect x="15" y="16" width="5" height="9" fill="#ffffff" />
          {/* Grand Ornate Golden-Orange European Kite Shield */}
          <rect x="17" y="4" width="24" height="25" fill="#09090b" />
          <rect x="19" y="28" width="20" height="7" fill="#09090b" />
          <rect x="22" y="34" width="14" height="6" fill="#09090b" />
          <rect x="26" y="39" width="6" height="5" fill="#09090b" />
          {/* Gilded Outer Rim */}
          <rect x="18" y="5" width="22" height="23" fill="#facc15" />
          <rect x="20" y="27" width="18" height="7" fill="#eab308" />
          <rect x="23" y="33" width="12" height="6" fill="#ca8a04" />
          <rect x="27" y="38" width="4" height="4" fill="#facc15" />
          {/* Fiery Shield Interior Field */}
          <rect x="21" y="8" width="16" height="19" fill="#ea580c" />
          <rect x="23" y="26" width="12" height="6" fill="#c2410c" />
          <rect x="25" y="31" width="8" height="4" fill="#9a3412" />
          {/* Mirror-Polished Reflecting Center Boss & Rebound Chevron */}
          <rect x="24" y="12" width="10" height="12" fill="#fed7aa" />
          <rect x="26" y="14" width="6" height="8" fill="#ffffff" />
          <rect x="28" y="16" width="2" height="4" fill="#f97316" />
          {/* Shield Rivets */}
          <rect x="20" y="7" width="2" height="2" fill="#fef08a" />
          <rect x="36" y="7" width="2" height="2" fill="#fef08a" />
          <rect x="20" y="25" width="2" height="2" fill="#fef08a" />
          <rect x="36" y="25" width="2" height="2" fill="#fef08a" />
        </svg>
      );

    // 16. TƯƠNG LAI GẦN — Victorian brass magnifying glass zooming in on ONE top card (#1) (NO CAT)
    case 'SHORT_FUTURE':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Top Edge of Deck + Single Highlighted Card (#1) */}
          <rect x="6" y="15" width="18" height="26" fill="#09090b" />
          <rect x="7" y="16" width="16" height="24" fill="#9d174d" />
          <rect x="9" y="12" width="18" height="26" fill="#09090b" />
          <rect x="10" y="13" width="16" height="24" fill="#fdf2f8" />
          <rect x="12" y="15" width="12" height="20" fill="#ec4899" />
          {/* Crisp "1" Emblem on Single Peeked Card */}
          <rect x="17" y="19" width="3" height="11" fill="#fef08a" />
          <rect x="15" y="20" width="2" height="2" fill="#fef08a" />
          <rect x="15" y="29" width="7" height="2" fill="#fef08a" />
          {/* Ornate Victorian Brass Magnifying Glass Ring */}
          <rect x="18" y="6" width="18" height="4" fill="#09090b" />
          <rect x="18" y="28" width="18" height="4" fill="#09090b" />
          <rect x="14" y="10" width="4" height="18" fill="#09090b" />
          <rect x="36" y="10" width="4" height="18" fill="#09090b" />
          {/* Brass Rim */}
          <rect x="19" y="7" width="16" height="3" fill="#facc15" />
          <rect x="19" y="28" width="16" height="3" fill="#ca8a04" />
          <rect x="15" y="10" width="3" height="18" fill="#eab308" />
          <rect x="36" y="10" width="3" height="18" fill="#facc15" />
          {/* Translucent Magnifying Lens Glass + Eye Highlight */}
          <rect x="18" y="10" width="18" height="18" fill="#fbcfe8" fillOpacity="0.88" />
          <rect x="20" y="12" width="14" height="14" fill="#f472b6" fillOpacity="0.55" />
          <rect x="20" y="12" width="5" height="3" fill="#ffffff" />
          <rect x="20" y="15" width="3" height="2" fill="#ffffff" />
          <rect x="24" y="17" width="6" height="5" fill="#fef08a" />
          <rect x="26" y="18" width="2" height="3" fill="#9d174d" />
          {/* Turned Mahogany & Brass Handle */}
          <rect x="34" y="29" width="5" height="5" fill="#09090b" />
          <rect x="37" y="32" width="5" height="5" fill="#09090b" />
          <rect x="40" y="35" width="6" height="7" fill="#09090b" />
          <rect x="35" y="30" width="3" height="3" fill="#facc15" />
          <rect x="38" y="33" width="3" height="3" fill="#92400e" />
          <rect x="41" y="36" width="4" height="5" fill="#78350f" />
          <rect x="43" y="39" width="2" height="2" fill="#facc15" />
        </svg>
      );

    // 17. SẮP ĐẶT TƯƠNG LAI — Arcane golden hourglass & 5 floating magic tarot cards being reordered (NO CAT)
    case 'ALTER_FUTURE':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Cosmic Stardust Aura */}
          <rect x="5" y="5" width="3" height="3" fill="#fef08a" />
          <rect x="40" y="5" width="3" height="3" fill="#fef08a" />
          <rect x="23" y="2" width="2" height="2" fill="#ffffff" />
          {/* 5 Miniature Glowing Tarot Cards Orbiting the Hourglass */}
          {/* Card 1 (Top-Left) */}
          <rect x="3" y="11" width="8" height="11" fill="#09090b" />
          <rect x="4" y="12" width="6" height="9" fill="#f5d0fe" />
          <rect x="6" y="14" width="2" height="5" fill="#9333ea" />
          {/* Card 2 (Bottom-Left) */}
          <rect x="5" y="28" width="8" height="11" fill="#09090b" />
          <rect x="6" y="29" width="6" height="9" fill="#e9d5ff" />
          <rect x="8" y="31" width="2" height="5" fill="#7e22ce" />
          {/* Card 3 (Top-Right) */}
          <rect x="37" y="11" width="8" height="11" fill="#09090b" />
          <rect x="38" y="12" width="6" height="9" fill="#f5d0fe" />
          <rect x="40" y="14" width="2" height="5" fill="#c026d3" />
          {/* Card 4 (Bottom-Right) */}
          <rect x="35" y="28" width="8" height="11" fill="#09090b" />
          <rect x="36" y="29" width="6" height="9" fill="#fef08a" />
          <rect x="38" y="31" width="2" height="5" fill="#9333ea" />
          {/* Golden Reordering Swap Arcs */}
          <rect x="11" y="9" width="6" height="2" fill="#fde047" />
          <rect x="31" y="9" width="6" height="2" fill="#fde047" />
          <rect x="13" y="39" width="6" height="2" fill="#f0abfc" />
          <rect x="29" y="39" width="6" height="2" fill="#f0abfc" />
          {/* Grand Arcane Golden Time Hourglass (Center) */}
          {/* Top & Bottom Gold Caps */}
          <rect x="15" y="6" width="18" height="5" fill="#09090b" />
          <rect x="16" y="7" width="16" height="3" fill="#facc15" />
          <rect x="18" y="7" width="12" height="1" fill="#fef08a" />
          <rect x="15" y="37" width="18" height="5" fill="#09090b" />
          <rect x="16" y="38" width="16" height="3" fill="#facc15" />
          <rect x="18" y="38" width="12" height="1" fill="#fef08a" />
          {/* Side Gold Pillars */}
          <rect x="16" y="11" width="2" height="26" fill="#ca8a04" />
          <rect x="30" y="11" width="2" height="26" fill="#ca8a04" />
          {/* Upper & Lower Crystal Bulbs */}
          <rect x="18" y="11" width="12" height="10" fill="#581c87" />
          <rect x="20" y="21" width="8" height="6" fill="#3b0764" />
          <rect x="18" y="27" width="12" height="10" fill="#581c87" />
          {/* Luminous Magenta-Gold Destiny Sand */}
          <rect x="19" y="14" width="10" height="5" fill="#e879f9" />
          <rect x="21" y="18" width="6" height="3" fill="#fef08a" />
          <rect x="23" y="21" width="2" height="10" fill="#ffffff" />
          <rect x="21" y="31" width="6" height="3" fill="#fef08a" />
          <rect x="19" y="33" width="10" height="4" fill="#d946ef" />
          {/* Glass Glint */}
          <rect x="19" y="12" width="2" height="4" fill="#ffffff" />
          <rect x="19" y="29" width="2" height="4" fill="#f5d0fe" />
        </svg>
      );

    // 18. NHÂN BẢN — Ornate baroque golden mirror reflecting a card into an identical luminous twin clone (NO CAT)
    case 'COPIES':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Ornate Baroque Gold Mirror Frame */}
          <rect x="9" y="3" width="30" height="42" fill="#09090b" />
          <rect x="5" y="7" width="38" height="34" fill="#09090b" />
          <rect x="10" y="4" width="28" height="40" fill="#ca8a04" />
          <rect x="7" y="8" width="34" height="32" fill="#facc15" />
          <rect x="11" y="5" width="26" height="2" fill="#fef08a" />
          {/* Crown Ornament Top & Bottom */}
          <rect x="20" y="1" width="8" height="4" fill="#fef08a" />
          <rect x="22" y="2" width="4" height="2" fill="#2dd4bf" />
          {/* Crystalline Teal-Cyan Mirror Surface */}
          <rect x="10" y="9" width="28" height="30" fill="#0f766e" />
          <rect x="12" y="11" width="24" height="26" fill="#14b8a6" />
          {/* Diagonal Mirror Glass Glint */}
          <rect x="13" y="12" width="4" height="4" fill="#99f6e4" />
          <rect x="17" y="12" width="2" height="2" fill="#ccfbf1" />
          <rect x="13" y="16" width="2" height="2" fill="#ccfbf1" />
          {/* Shimmering Center Mirror Axis Line */}
          <rect x="23" y="10" width="2" height="28" fill="#ccfbf1" />
          {/* Left Card (Original) */}
          <rect x="11" y="16" width="11" height="17" fill="#09090b" />
          <rect x="12" y="17" width="9" height="15" fill="#f0fdfa" />
          <rect x="14" y="19" width="5" height="11" fill="#0d9488" />
          <rect x="15" y="22" width="3" height="5" fill="#5eead4" />
          {/* Right Card (Radiant Gold-Cyan Cloned Twin Stepping Out!) */}
          <rect x="26" y="14" width="12" height="19" fill="#09090b" />
          <rect x="27" y="15" width="10" height="17" fill="#fef9c3" />
          <rect x="29" y="17" width="6" height="13" fill="#2dd4bf" />
          <rect x="30" y="20" width="4" height="7" fill="#fef08a" />
          <rect x="31" y="22" width="2" height="3" fill="#ffffff" />
          {/* Twin Mirror Sparkles */}
          <rect x="4" y="4" width="3" height="3" fill="#99f6e4" />
          <rect x="41" y="4" width="3" height="3" fill="#fef08a" />
          <rect x="41" y="41" width="3" height="3" fill="#99f6e4" />
          <rect x="4" y="41" width="3" height="3" fill="#fef08a" />
        </svg>
      );

    // 19. QUẤY RỐI 2 — Twin heavy medieval wrought-iron padlocks chained together with glowing crimson keyholes (NO CAT)
    case 'ANNOY_2':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Connecting Forged Steel Chains */}
          <rect x="14" y="26" width="20" height="4" fill="#09090b" />
          <rect x="15" y="27" width="18" height="2" fill="#94a3b8" />
          <rect x="18" y="25" width="4" height="6" fill="#cbd5e1" />
          <rect x="26" y="25" width="4" height="6" fill="#cbd5e1" />
          {/* Left Heavy Medieval Padlock */}
          {/* Shackle */}
          <rect x="6" y="8" width="12" height="12" fill="#09090b" />
          <rect x="7" y="9" width="10" height="10" fill="#cbd5e1" />
          <rect x="10" y="12" width="4" height="7" fill="#27272a" />
          {/* Padlock Body */}
          <rect x="3" y="18" width="18" height="21" fill="#09090b" />
          <rect x="4" y="19" width="16" height="19" fill="#9f1239" />
          <rect x="6" y="21" width="12" height="15" fill="#e11d48" />
          <rect x="6" y="21" width="12" height="2" fill="#fb7185" />
          {/* Glowing Golden Keyhole */}
          <rect x="10" y="25" width="4" height="4" fill="#fef08a" />
          <rect x="11" y="28" width="2" height="5" fill="#facc15" />
          {/* Right Heavy Medieval Padlock */}
          {/* Shackle */}
          <rect x="30" y="11" width="12" height="12" fill="#09090b" />
          <rect x="31" y="12" width="10" height="10" fill="#cbd5e1" />
          <rect x="34" y="15" width="4" height="7" fill="#27272a" />
          {/* Padlock Body */}
          <rect x="27" y="21" width="18" height="21" fill="#09090b" />
          <rect x="28" y="22" width="16" height="19" fill="#881337" />
          <rect x="30" y="24" width="12" height="15" fill="#e11d48" />
          <rect x="30" y="24" width="12" height="2" fill="#fb7185" />
          {/* Glowing Golden Keyhole */}
          <rect x="34" y="28" width="4" height="4" fill="#fef08a" />
          <rect x="35" y="31" width="2" height="5" fill="#facc15" />
          {/* Hex Curse Sparks */}
          <rect x="22" y="6" width="4" height="4" fill="#fda4af" />
          <rect x="23" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="22" y="38" width="4" height="4" fill="#fb7185" />
        </svg>
      );

    // 20. QUẤY RỐI 1 — Single massive medieval iron padlock chained across a sealed card (NO CAT)
    case 'ANNOY_1':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Steel Diagonal Chains */}
          <rect x="4" y="28" width="40" height="5" fill="#09090b" />
          <rect x="5" y="29" width="38" height="3" fill="#94a3b8" />
          <rect x="7" y="27" width="4" height="7" fill="#cbd5e1" />
          <rect x="37" y="27" width="4" height="7" fill="#cbd5e1" />
          {/* Heavy Iron Shackle Arch */}
          <rect x="14" y="4" width="20" height="17" fill="#09090b" />
          <rect x="16" y="6" width="16" height="15" fill="#e2e8f0" />
          <rect x="17" y="7" width="14" height="3" fill="#ffffff" />
          <rect x="20" y="10" width="8" height="11" fill="#1e293b" />
          {/* Giant Medieval Iron-Bronze Padlock Body */}
          <rect x="9" y="18" width="30" height="26" fill="#09090b" />
          <rect x="10" y="19" width="28" height="24" fill="#9a3412" />
          <rect x="12" y="21" width="24" height="20" fill="#ea580c" />
          <rect x="12" y="21" width="24" height="3" fill="#fb923c" />
          {/* Corner Forged Rivets */}
          <rect x="13" y="22" width="2" height="2" fill="#fed7aa" />
          <rect x="33" y="22" width="2" height="2" fill="#fed7aa" />
          <rect x="13" y="38" width="2" height="2" fill="#7c2d12" />
          <rect x="33" y="38" width="2" height="2" fill="#7c2d12" />
          {/* Deep Glowing Keyhole */}
          <rect x="20" y="26" width="8" height="7" fill="#09090b" />
          <rect x="22" y="32" width="4" height="7" fill="#09090b" />
          <rect x="22" y="28" width="4" height="3" fill="#fef08a" />
          <rect x="23" y="31" width="2" height="5" fill="#facc15" />
        </svg>
      );

    // 21. BỐC ĐÁY — Tall 3D stack of royal cards with glowing golden bottom card sliding cleanly out (NO CAT)
    case 'DRAW_BOTTOM':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Stacked Royal Deck Layers (Top to Near-Bottom) */}
          <rect x="8" y="4" width="28" height="7" fill="#09090b" />
          <rect x="9" y="5" width="26" height="5" fill="#bef264" />
          <rect x="11" y="6" width="22" height="2" fill="#ecfccb" />

          <rect x="8" y="11" width="28" height="7" fill="#09090b" />
          <rect x="9" y="12" width="26" height="5" fill="#a3e635" />

          <rect x="8" y="18" width="28" height="7" fill="#09090b" />
          <rect x="9" y="19" width="26" height="5" fill="#84cc16" />

          <rect x="8" y="25" width="28" height="6" fill="#09090b" />
          <rect x="9" y="26" width="26" height="4" fill="#65a30d" />
          {/* Glowing Golden Bottom-Most Card Sliding Out to the Right! */}
          <rect x="13" y="32" width="31" height="10" fill="#09090b" />
          <rect x="14" y="33" width="29" height="8" fill="#facc15" />
          <rect x="16" y="34" width="25" height="6" fill="#fef08a" />
          <rect x="18" y="36" width="16" height="2" fill="#eab308" />
          {/* Bold Emerald-White Pull-Out Arrow pointing to Bottom Card */}
          <rect x="3" y="35" width="9" height="4" fill="#ffffff" />
          <rect x="8" y="32" width="3" height="10" fill="#fef08a" />
          <rect x="11" y="34" width="3" height="6" fill="#fef08a" />
          {/* Sparkles */}
          <rect x="39" y="26" width="4" height="4" fill="#fef08a" />
          <rect x="42" y="42" width="3" height="3" fill="#d9f99d" />
        </svg>
      );

    // 22. BỐC NGẪU NHIÊN — 3D isometric ivory-and-gold European tavern die over mystery cards (NO CAT)
    case 'DRAW_RANDOM':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Mystery Cards Fanned Behind Die */}
          <rect x="3" y="12" width="11" height="16" fill="#09090b" />
          <rect x="4" y="13" width="9" height="14" fill="#15803d" />
          <rect x="6" y="16" width="5" height="8" fill="#bbf7d0" />
          <rect x="34" y="12" width="11" height="16" fill="#09090b" />
          <rect x="35" y="13" width="9" height="14" fill="#15803d" />
          <rect x="37" y="16" width="5" height="8" fill="#bbf7d0" />
          {/* Large Ornate 3D Ivory & Gold Die */}
          <rect x="10" y="9" width="28" height="31" fill="#09090b" />
          {/* Gold Frame */}
          <rect x="11" y="10" width="26" height="29" fill="#facc15" />
          {/* Top Lit Face */}
          <rect x="13" y="12" width="22" height="7" fill="#ffffff" />
          {/* Front Main Ivory Face */}
          <rect x="13" y="20" width="22" height="17" fill="#f0fdf4" />
          <rect x="13" y="34" width="22" height="3" fill="#dcfce7" />
          {/* Crisp Pips (5-face with Crimson Center Star Pip) */}
          <rect x="16" y="22" width="4" height="4" fill="#14532d" />
          <rect x="28" y="22" width="4" height="4" fill="#14532d" />
          <rect x="22" y="26" width="4" height="4" fill="#dc2626" />
          <rect x="23" y="27" width="2" height="2" fill="#fef08a" />
          <rect x="16" y="31" width="4" height="4" fill="#14532d" />
          <rect x="28" y="31" width="4" height="4" fill="#14532d" />
          {/* Top Face Pips */}
          <rect x="17" y="14" width="3" height="2" fill="#166534" />
          <rect x="28" y="14" width="3" height="2" fill="#166534" />
          {/* Lucky Sparkles */}
          <rect x="22" y="2" width="4" height="4" fill="#fef08a" />
          <rect x="6" y="39" width="3" height="3" fill="#fef08a" />
          <rect x="39" y="39" width="3" height="3" fill="#fef08a" />
        </svg>
      );

    // 23. CƯỚP BÀI — Venetian gold-trimmed masquerade domino mask & gloved rogue hand snatching a gold card (NO CAT)
    case 'STEAL':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Ornate Venetian Masquerade Domino Mask */}
          <rect x="4" y="8" width="40" height="14" fill="#09090b" />
          <rect x="6" y="6" width="15" height="4" fill="#09090b" />
          <rect x="27" y="6" width="15" height="4" fill="#09090b" />
          {/* Gold Filigree Mask Rim */}
          <rect x="5" y="9" width="38" height="12" fill="#facc15" />
          <rect x="7" y="7" width="13" height="4" fill="#fef08a" />
          <rect x="28" y="7" width="13" height="4" fill="#fef08a" />
          {/* Matte Obsidian Mask Body */}
          <rect x="7" y="10" width="34" height="10" fill="#1c1917" />
          <rect x="21" y="18" width="6" height="4" fill="#09090b" />
          {/* Gleaming Slanted Eye Slits */}
          <rect x="10" y="12" width="9" height="5" fill="#09090b" />
          <rect x="11" y="13" width="7" height="3" fill="#fef08a" />
          <rect x="14" y="13" width="2" height="3" fill="#b45309" />
          <rect x="29" y="12" width="9" height="5" fill="#09090b" />
          <rect x="30" y="13" width="7" height="3" fill="#fef08a" />
          <rect x="32" y="13" width="2" height="3" fill="#b45309" />
          {/* Snatched Golden Playing Card Below */}
          <rect x="15" y="24" width="18" height="21" fill="#09090b" />
          <rect x="16" y="25" width="16" height="19" fill="#facc15" />
          <rect x="18" y="27" width="12" height="15" fill="#fef08a" />
          <rect x="21" y="31" width="6" height="7" fill="#b45309" />
          <rect x="23" y="33" width="2" height="3" fill="#fef9c3" />
          {/* Sleek White-Gloved Rogue Fingers Gripping Card Edges */}
          <rect x="9" y="30" width="8" height="10" fill="#09090b" />
          <rect x="10" y="31" width="6" height="2" fill="#f8fafc" />
          <rect x="10" y="34" width="6" height="2" fill="#e2e8f0" />
          <rect x="10" y="37" width="6" height="2" fill="#cbd5e1" />
          <rect x="31" y="30" width="8" height="10" fill="#09090b" />
          <rect x="32" y="31" width="6" height="2" fill="#f8fafc" />
          <rect x="32" y="34" width="6" height="2" fill="#e2e8f0" />
          <rect x="32" y="37" width="6" height="2" fill="#cbd5e1" />
          {/* Swift Motion Lines */}
          <rect x="3" y="26" width="5" height="2" fill="#fde047" />
          <rect x="40" y="26" width="5" height="2" fill="#fde047" />
        </svg>
      );

    // 24. ĐẢO CHIỀU — Bold twin baroque opposing circular arrows around a brass European compass rose (NO CAT)
    case 'REVERSE':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Top Golden Reversing Arrow (Left -> Right) */}
          <rect x="8" y="6" width="25" height="6" fill="#09090b" />
          <rect x="28" y="2" width="6" height="14" fill="#09090b" />
          <rect x="33" y="4" width="5" height="10" fill="#09090b" />
          <rect x="37" y="6" width="4" height="6" fill="#09090b" />
          <rect x="9" y="7" width="23" height="4" fill="#facc15" />
          <rect x="11" y="7" width="18" height="2" fill="#fef08a" />
          <rect x="29" y="3" width="4" height="12" fill="#fef08a" />
          <rect x="33" y="5" width="4" height="8" fill="#facc15" />
          <rect x="37" y="7" width="3" height="4" fill="#ffffff" />
          {/* Left Curve Tail Upward */}
          <rect x="6" y="10" width="6" height="10" fill="#09090b" />
          <rect x="7" y="11" width="4" height="8" fill="#eab308" />

          {/* Bottom Silver-Indigo Reversing Arrow (Right -> Left) */}
          <rect x="15" y="36" width="25" height="6" fill="#09090b" />
          <rect x="14" y="32" width="6" height="14" fill="#09090b" />
          <rect x="10" y="34" width="5" height="10" fill="#09090b" />
          <rect x="7" y="36" width="4" height="6" fill="#09090b" />
          <rect x="16" y="37" width="23" height="4" fill="#a5b4fc" />
          <rect x="19" y="37" width="18" height="2" fill="#e0e7ff" />
          <rect x="15" y="33" width="4" height="12" fill="#e0e7ff" />
          <rect x="11" y="35" width="4" height="8" fill="#a5b4fc" />
          <rect x="8" y="37" width="3" height="4" fill="#ffffff" />
          {/* Right Curve Tail Downward */}
          <rect x="36" y="28" width="6" height="10" fill="#09090b" />
          <rect x="37" y="29" width="4" height="8" fill="#818cf8" />

          {/* Center Ornate Brass European Compass Rose */}
          <rect x="16" y="16" width="16" height="16" fill="#09090b" />
          <rect x="17" y="17" width="14" height="14" fill="#312e81" />
          <rect x="19" y="19" width="10" height="10" fill="#4f46e5" />
          {/* 4-Pointed Star Needle */}
          <rect x="23" y="15" width="2" height="18" fill="#fef08a" />
          <rect x="15" y="23" width="18" height="2" fill="#e0e7ff" />
          <rect x="21" y="21" width="6" height="6" fill="#facc15" />
          <rect x="23" y="23" width="2" height="2" fill="#ffffff" />
        </svg>
      );

    // 25. TRẢ GIÁ — Imperial Baroque golden balance scales weighing 2 glowing cards against 1 secret return card (NO CAT)
    case 'BARGAIN':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Imperial Gold Aura & Corner Stars */}
          <rect x="4" y="4" width="3" height="3" fill="#fef08a" />
          <rect x="41" y="4" width="3" height="3" fill="#fef08a" />
          <rect x="22" y="2" width="4" height="4" fill="#ffffff" />
          {/* Ornate Baroque Scale Pillar & Crown Finial */}
          <rect x="21" y="5" width="6" height="37" fill="#09090b" />
          <rect x="22" y="6" width="4" height="35" fill="#ca8a04" />
          <rect x="23" y="6" width="2" height="34" fill="#fef08a" />
          {/* Pedestal Base */}
          <rect x="13" y="40" width="22" height="6" fill="#09090b" />
          <rect x="14" y="41" width="20" height="4" fill="#eab308" />
          <rect x="16" y="41" width="16" height="2" fill="#fef08a" />
          <rect x="17" y="37" width="14" height="4" fill="#09090b" />
          <rect x="18" y="38" width="12" height="3" fill="#facc15" />
          {/* Gilded Balance Crossbeam */}
          <rect x="5" y="10" width="38" height="5" fill="#09090b" />
          <rect x="6" y="11" width="36" height="3" fill="#facc15" />
          <rect x="8" y="11" width="32" height="1" fill="#fef9c3" />
          {/* Center Ruby Fulcrum Gem */}
          <rect x="20" y="9" width="8" height="7" fill="#09090b" />
          <rect x="21" y="10" width="6" height="5" fill="#dc2626" />
          <rect x="22" y="11" width="4" height="3" fill="#f97316" />
          <rect x="23" y="11" width="2" height="1" fill="#fef08a" />
          {/* Left Pan Chains */}
          <rect x="9" y="15" width="2" height="13" fill="#fde047" />
          <rect x="15" y="15" width="2" height="13" fill="#ca8a04" />
          {/* Left Pan — 2 Glowing Drawn Cards (+2) */}
          <rect x="4" y="18" width="9" height="12" fill="#09090b" />
          <rect x="5" y="19" width="7" height="10" fill="#fef9c3" />
          <rect x="6" y="21" width="5" height="6" fill="#22c55e" />
          <rect x="9" y="16" width="9" height="13" fill="#09090b" />
          <rect x="10" y="17" width="7" height="11" fill="#ffffff" />
          <rect x="11" y="19" width="5" height="7" fill="#f59e0b" />
          <rect x="12" y="21" width="3" height="3" fill="#fef08a" />
          {/* Left Brass Weighing Bowl */}
          <rect x="3" y="28" width="18" height="5" fill="#09090b" />
          <rect x="4" y="29" width="16" height="3" fill="#eab308" />
          <rect x="6" y="30" width="12" height="2" fill="#fef08a" />
          {/* Right Pan Chains */}
          <rect x="31" y="15" width="2" height="13" fill="#ca8a04" />
          <rect x="37" y="15" width="2" height="13" fill="#fde047" />
          {/* Right Pan — 1 Crimson Secret Return Card (-1) */}
          <rect x="30" y="17" width="10" height="13" fill="#09090b" />
          <rect x="31" y="18" width="8" height="11" fill="#fecaca" />
          <rect x="32" y="20" width="6" height="7" fill="#dc2626" />
          <rect x="34" y="22" width="2" height="3" fill="#fef08a" />
          {/* Right Brass Weighing Bowl */}
          <rect x="27" y="28" width="18" height="5" fill="#09090b" />
          <rect x="28" y="29" width="16" height="3" fill="#eab308" />
          <rect x="30" y="30" width="12" height="2" fill="#fef08a" />
          {/* Radiant Sparkles Beneath Pans */}
          <rect x="8" y="35" width="3" height="3" fill="#fef08a" />
          <rect x="37" y="35" width="3" height="3" fill="#fb923c" />
        </svg>
      );

    // 26. SIÊU MÈO THƯỜNG — Majestic European Emperor Cat in jeweled crown, royal crimson cape & golden scepter
    case 'SUPER_CAT':
      return (
        <svg viewBox="0 0 48 48" shapeRendering="crispEdges" className={className}>
          {/* Radiant Imperial Sunburst Halo */}
          <rect x="22" y="1" width="4" height="4" fill="#fef08a" />
          <rect x="6" y="6" width="4" height="4" fill="#fde047" />
          <rect x="38" y="6" width="4" height="4" fill="#fde047" />
          <rect x="3" y="21" width="4" height="3" fill="#fbcfe8" />
          <rect x="41" y="21" width="4" height="3" fill="#fbcfe8" />
          <rect x="11" y="9" width="26" height="24" fill="#9d174d" />
          {/* Grand Jeweled European Royal Crown */}
          <rect x="13" y="4" width="22" height="10" fill="#09090b" />
          <rect x="14" y="5" width="4" height="7" fill="#facc15" />
          <rect x="22" y="3" width="4" height="9" fill="#fef08a" />
          <rect x="30" y="5" width="4" height="7" fill="#facc15" />
          <rect x="14" y="9" width="20" height="4" fill="#eab308" />
          <rect x="16" y="10" width="16" height="2" fill="#fef08a" />
          {/* Crown Jewels (Ruby, Sapphire, Emerald) */}
          <rect x="23" y="9" width="2" height="3" fill="#ef4444" />
          <rect x="17" y="10" width="2" height="2" fill="#38bdf8" />
          <rect x="29" y="10" width="2" height="2" fill="#34d399" />
          {/* Majestic Emperor Cat Ears & Golden-Cream Head */}
          <rect x="11" y="12" width="6" height="6" fill="#09090b" />
          <rect x="31" y="12" width="6" height="6" fill="#09090b" />
          <rect x="12" y="13" width="4" height="4" fill="#f59e0b" />
          <rect x="32" y="13" width="4" height="4" fill="#f59e0b" />
          <rect x="13" y="14" width="2" height="2" fill="#fda4af" />
          <rect x="33" y="14" width="2" height="2" fill="#fda4af" />
          <rect x="11" y="15" width="26" height="16" fill="#09090b" />
          <rect x="12" y="16" width="24" height="14" fill="#fef3c7" />
          <rect x="14" y="17" width="20" height="12" fill="#ffffff" />
          {/* Proud Glowing Imperial Cat Eyes */}
          <rect x="15" y="19" width="5" height="5" fill="#18181b" />
          <rect x="28" y="19" width="5" height="5" fill="#18181b" />
          <rect x="16" y="20" width="3" height="3" fill="#facc15" />
          <rect x="29" y="20" width="3" height="3" fill="#facc15" />
          <rect x="16" y="20" width="1" height="1" fill="#ffffff" />
          <rect x="29" y="20" width="1" height="1" fill="#ffffff" />
          {/* Rosy Royal Cheeks & Confident Cat Smirk */}
          <rect x="13" y="24" width="3" height="2" fill="#fb7185" />
          <rect x="32" y="24" width="3" height="2" fill="#fb7185" />
          <rect x="23" y="24" width="2" height="1" fill="#f43f5e" />
          <rect x="20" y="26" width="8" height="2" fill="#78350f" />
          {/* Ermine White Fur Collar & Royal Crimson Mantle */}
          <rect x="7" y="30" width="34" height="14" fill="#09090b" />
          <rect x="8" y="31" width="32" height="12" fill="#be123c" />
          <rect x="10" y="32" width="28" height="10" fill="#e11d48" />
          {/* Fluffy White Ermine Trim with Black Spots */}
          <rect x="9" y="30" width="30" height="5" fill="#f8fafc" />
          <rect x="12" y="32" width="2" height="2" fill="#18181b" />
          <rect x="18" y="32" width="2" height="2" fill="#18181b" />
          <rect x="28" y="32" width="2" height="2" fill="#18181b" />
          <rect x="34" y="32" width="2" height="2" fill="#18181b" />
          {/* Golden Royal Clasp Gem & Scepter */}
          <rect x="21" y="34" width="6" height="6" fill="#facc15" />
          <rect x="22" y="35" width="4" height="4" fill="#fef08a" />
          <rect x="23" y="36" width="2" height="2" fill="#ec4899" />
          {/* Orbiting Mini Cat Summon Sparks */}
          <rect x="3" y="34" width="4" height="5" fill="#fef08a" />
          <rect x="41" y="34" width="4" height="5" fill="#fef08a" />
        </svg>
      );
  }
});
