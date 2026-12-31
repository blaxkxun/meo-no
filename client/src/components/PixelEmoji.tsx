interface PixelEmojiProps {
  emoji: string;
  className?: string;
}

/**
 * Custom 16x16 Animated Pixel Art Emojis (crispEdges + retro stepped CSS animations).
 */
export function PixelEmoji({ emoji, className = 'w-9 h-9' }: PixelEmojiProps) {
  switch (emoji) {
    // 😂 Cười xỉu — bouncing face + spurting pixel tears
    case '😂':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          <g className="px-anim-bounce">
            <rect x="4" y="2" width="8" height="12" fill="#facc15" />
            <rect x="3" y="3" width="10" height="10" fill="#facc15" />
            <rect x="2" y="4" width="12" height="8" fill="#facc15" />
            <rect x="4" y="3" width="8" height="1" fill="#fef08a" />
            {/* Happy closed laughing eyes >< */}
            <rect x="4" y="6" width="2" height="1" fill="#18181b" />
            <rect x="5" y="5" width="1" height="1" fill="#18181b" />
            <rect x="10" y="6" width="2" height="1" fill="#18181b" />
            <rect x="10" y="5" width="1" height="1" fill="#18181b" />
            {/* Wide open laughing mouth */}
            <rect x="5" y="9" width="6" height="3" fill="#7f1d1d" />
            <rect x="5" y="9" width="6" height="1" fill="#ffffff" />
            <rect x="6" y="11" width="4" height="1" fill="#fb7185" />
          </g>
          {/* Animated shooting pixel tears */}
          <g className="px-anim-tears">
            <rect x="1" y="7" width="2" height="2" fill="#38bdf8" />
            <rect x="0" y="9" width="1" height="2" fill="#bae6fd" />
            <rect x="13" y="7" width="2" height="2" fill="#38bdf8" />
            <rect x="15" y="9" width="1" height="2" fill="#bae6fd" />
          </g>
        </svg>
      );

    // 😱 Hoảng quá! — vibrating blue-top face + popping eyes
    case '😱':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          <g className="px-anim-pulse-step">
            <rect x="4" y="2" width="8" height="4" fill="#38bdf8" />
            <rect x="3" y="3" width="10" height="3" fill="#38bdf8" />
            <rect x="3" y="6" width="10" height="7" fill="#fde047" />
            <rect x="4" y="13" width="8" height="1" fill="#facc15" />
            {/* Giant panicked pixel eyes */}
            <rect x="4" y="5" width="3" height="3" fill="#ffffff" />
            <rect x="9" y="5" width="3" height="3" fill="#ffffff" />
            <rect x="5" y="6" width="1" height="1" fill="#09090b" />
            <rect x="10" y="6" width="1" height="1" fill="#09090b" />
            {/* Screaming O-mouth */}
            <rect x="6" y="9" width="4" height="4" fill="#18181b" />
            <rect x="7" y="10" width="2" height="2" fill="#ef4444" />
            {/* Hands on cheeks */}
            <rect x="2" y="9" width="2" height="4" fill="#fbbf24" />
            <rect x="12" y="9" width="2" height="4" fill="#fbbf24" />
          </g>
        </svg>
      );

    // 😼 Cười đểu — sly pixel cat + twinkling gleam
    case '😼':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          {/* Cat ears */}
          <rect x="2" y="2" width="3" height="3" fill="#a855f7" />
          <rect x="11" y="2" width="3" height="3" fill="#a855f7" />
          <rect x="3" y="3" width="1" height="1" fill="#f5d0fe" />
          <rect x="12" y="3" width="1" height="1" fill="#f5d0fe" />
          {/* Head */}
          <rect x="3" y="4" width="10" height="9" fill="#9333ea" />
          <rect x="2" y="5" width="12" height="7" fill="#9333ea" />
          {/* Half-lidded sly eyes */}
          <rect x="4" y="6" width="3" height="1" fill="#18181b" />
          <rect x="9" y="6" width="3" height="1" fill="#18181b" />
          <rect x="4" y="7" width="3" height="2" fill="#fef08a" />
          <rect x="9" y="7" width="3" height="2" fill="#fef08a" />
          <rect x="6" y="7" width="1" height="2" fill="#18181b" />
          <rect x="11" y="7" width="1" height="2" fill="#18181b" />
          {/* Crooked sly grin */}
          <rect x="6" y="11" width="4" height="1" fill="#ffffff" />
          <rect x="10" y="10" width="2" height="1" fill="#ffffff" />
          {/* Twinkling sparkle */}
          <g className="px-anim-spark">
            <rect x="13" y="1" width="1" height="3" fill="#fef08a" />
            <rect x="12" y="2" width="3" height="1" fill="#fef08a" />
          </g>
        </svg>
      );

    // 😡 Cay cú! — furious shaking red face + pulsing vein + steam puffs
    case '😡':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          <g className="px-anim-pulse-step">
            <rect x="4" y="3" width="8" height="11" fill="#dc2626" />
            <rect x="3" y="4" width="10" height="9" fill="#dc2626" />
            <rect x="2" y="5" width="12" height="7" fill="#ef4444" />
            {/* Angry furrowed brows */}
            <rect x="4" y="6" width="2" height="1" fill="#18181b" />
            <rect x="6" y="7" width="1" height="1" fill="#18181b" />
            <rect x="10" y="6" width="2" height="1" fill="#18181b" />
            <rect x="9" y="7" width="1" height="1" fill="#18181b" />
            {/* Glowing fierce eyes */}
            <rect x="4" y="8" width="2" height="1" fill="#fef08a" />
            <rect x="10" y="8" width="2" height="1" fill="#fef08a" />
            {/* Gritted teeth */}
            <rect x="5" y="11" width="6" height="2" fill="#ffffff" />
            <rect x="7" y="11" width="1" height="2" fill="#18181b" />
            <rect x="9" y="11" width="1" height="2" fill="#18181b" />
          </g>
          {/* Rising steam puffs */}
          <g className="px-anim-steam">
            <rect x="2" y="1" width="2" height="2" fill="#fca5a5" />
            <rect x="12" y="0" width="2" height="2" fill="#fecaca" />
          </g>
        </svg>
      );

    // 🙏 Tha cho tui! — bobbing pleading cat paws + shimmering eyes
    case '🙏':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          <g className="px-anim-bounce">
            {/* Cute pleading face */}
            <rect x="4" y="1" width="8" height="8" fill="#fde047" />
            <rect x="3" y="2" width="10" height="6" fill="#fde047" />
            {/* Giant shiny puppy eyes */}
            <rect x="4" y="3" width="3" height="3" fill="#18181b" />
            <rect x="9" y="3" width="3" height="3" fill="#18181b" />
            <rect x="4" y="3" width="1" height="1" fill="#ffffff" className="px-anim-spark" />
            <rect x="9" y="3" width="1" height="1" fill="#ffffff" className="px-anim-spark" />
            <rect x="6" y="5" width="1" height="1" fill="#bae6fd" />
            <rect x="11" y="5" width="1" height="1" fill="#bae6fd" />
            {/* Praying hands pressed together */}
            <rect x="6" y="8" width="4" height="6" fill="#fed7aa" />
            <rect x="5" y="10" width="6" height="4" fill="#fdba74" />
            <rect x="7" y="8" width="2" height="6" fill="#ea580c" opacity="0.35" />
            <rect x="4" y="13" width="8" height="2" fill="#3b82f6" />
          </g>
        </svg>
      );

    // 😭 Khóc ròng — animated waterfall pixel tears
    case '😭':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          <rect x="4" y="2" width="8" height="12" fill="#facc15" />
          <rect x="3" y="3" width="10" height="10" fill="#facc15" />
          <rect x="2" y="4" width="12" height="8" fill="#facc15" />
          {/* Closed crying eyes */}
          <rect x="4" y="6" width="3" height="1" fill="#18181b" />
          <rect x="9" y="6" width="3" height="1" fill="#18181b" />
          {/* Waterfall tear streams */}
          <g className="px-anim-waterfall">
            <rect x="4" y="7" width="2" height="8" fill="#38bdf8" />
            <rect x="5" y="8" width="1" height="6" fill="#bae6fd" />
            <rect x="10" y="7" width="2" height="8" fill="#38bdf8" />
            <rect x="10" y="8" width="1" height="6" fill="#bae6fd" />
          </g>
          {/* Wailing mouth */}
          <rect x="6" y="10" width="4" height="3" fill="#7f1d1d" />
          <rect x="7" y="11" width="2" height="1" fill="#fb7185" />
        </svg>
      );

    // 💣 Coi chừng bom! — pulsing pixel bomb with flickering fuse spark
    case '💣':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          <g className="px-anim-pulse-step">
            <rect x="4" y="5" width="8" height="9" fill="#18181b" />
            <rect x="3" y="6" width="10" height="7" fill="#18181b" />
            <rect x="6" y="4" width="4" height="2" fill="#3f3f46" />
            <rect x="4" y="7" width="2" height="2" fill="#52525b" />
            {/* Glowing danger eyes on bomb */}
            <rect x="5" y="9" width="2" height="2" fill="#ef4444" />
            <rect x="9" y="9" width="2" height="2" fill="#ef4444" />
          </g>
          {/* Fuse */}
          <rect x="9" y="3" width="2" height="2" fill="#d6d3d1" />
          {/* Flickering pixel spark */}
          <g className="px-anim-spark">
            <rect x="11" y="1" width="3" height="3" fill="#f97316" />
            <rect x="12" y="2" width="1" height="1" fill="#fef08a" />
            <rect x="10" y="1" width="1" height="1" fill="#fef08a" />
            <rect x="14" y="3" width="1" height="1" fill="#ef4444" />
          </g>
        </svg>
      );

    // 👏 Hay quá! — clapping pixel hands with golden burst
    case '👏':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          <g className="px-anim-clap-l">
            <rect x="3" y="6" width="4" height="7" fill="#facc15" />
            <rect x="2" y="8" width="2" height="4" fill="#eab308" />
            <rect x="4" y="4" width="2" height="3" fill="#fef08a" />
          </g>
          <g className="px-anim-clap-r">
            <rect x="9" y="6" width="4" height="7" fill="#fbbf24" />
            <rect x="12" y="8" width="2" height="4" fill="#d97706" />
            <rect x="10" y="4" width="2" height="3" fill="#fef08a" />
          </g>
          {/* Clap sparks */}
          <g className="px-anim-spark">
            <rect x="7" y="1" width="2" height="2" fill="#fef08a" />
            <rect x="4" y="2" width="1" height="2" fill="#fb923c" />
            <rect x="11" y="2" width="1" height="2" fill="#fb923c" />
          </g>
        </svg>
      );

    // 🔥 Cháy quá! — dancing 3-layer pixel fire
    case '🔥':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          <g className="px-anim-flame">
            {/* Outer Red Flame */}
            <rect x="6" y="1" width="3" height="3" fill="#ef4444" />
            <rect x="4" y="4" width="8" height="4" fill="#ef4444" />
            <rect x="3" y="7" width="10" height="6" fill="#dc2626" />
            <rect x="4" y="13" width="8" height="2" fill="#b91c1c" />
            {/* Mid Orange Flame */}
            <rect x="6" y="4" width="4" height="4" fill="#f97316" />
            <rect x="4" y="8" width="8" height="5" fill="#f97316" />
            {/* Bright Yellow Core */}
            <rect x="6" y="9" width="4" height="4" fill="#fef08a" />
            <rect x="7" y="8" width="2" height="2" fill="#ffffff" />
          </g>
        </svg>
      );

    // 🫣 Hồi hộp... — peeking eye between shifting pixel fingers
    case '🫣':
    default:
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixel-art-crisp overflow-visible ${className}`}>
          {/* Face */}
          <rect x="4" y="2" width="8" height="12" fill="#facc15" />
          <rect x="3" y="3" width="10" height="10" fill="#facc15" />
          <rect x="2" y="4" width="12" height="8" fill="#facc15" />
          {/* Peeking wide eye */}
          <rect x="8" y="5" width="4" height="3" fill="#ffffff" />
          <rect x="9" y="6" width="2" height="2" fill="#18181b" className="px-anim-peek-eye" />
          {/* Covering pixel hands/fingers */}
          <g className="px-anim-bounce">
            <rect x="2" y="6" width="6" height="8" fill="#f59e0b" />
            <rect x="3" y="5" width="2" height="3" fill="#fbbf24" />
            <rect x="6" y="5" width="2" height="3" fill="#fbbf24" />
            <rect x="9" y="9" width="5" height="5" fill="#f59e0b" />
            <rect x="12" y="6" width="2" height="4" fill="#fbbf24" />
          </g>
        </svg>
      );
  }
}
