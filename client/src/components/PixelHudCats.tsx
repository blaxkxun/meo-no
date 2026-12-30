interface PixelHudCatsProps {
  isMyTurn: boolean;
  isDanger: boolean;
  side: 'left' | 'right';
}

/**
 * Cozy static & animated Pixel Art cats perched neatly atop the Left & Right Arcade HUD cabinets.
 * Strictly `pointer-events-none` so they add arcade charm without obstructing HUD or cards.
 */
export function PixelHudCats({ isMyTurn, isDanger, side }: PixelHudCatsProps) {
  if (side === 'left') {
    return (
      <div className="pointer-events-none hidden lg:flex items-end gap-1.5 absolute -top-[34px] left-3 z-10 select-none">
        {/* Static cozy sleeping orange pixel cat */}
        <div className="relative flex flex-col items-center">
          <span className="px-cat-zzz absolute -top-2.5 right-1 text-[9px] font-black text-amber-200/80">
            z
          </span>
          <svg
            viewBox="0 0 20 14"
            shapeRendering="crispEdges"
            className="w-13 h-9 pixel-art-crisp drop-shadow-[0_2px_0_rgba(0,0,0,0.75)]"
          >
            <rect x="3" y="6" width="13" height="6" fill="#f97316" />
            <rect x="2" y="8" width="15" height="4" fill="#ea580c" />
            <rect x="4" y="5" width="11" height="2" fill="#fb923c" />
            <rect x="8" y="6" width="2" height="2" fill="#9a3412" />
            <rect x="11" y="6" width="2" height="2" fill="#9a3412" />
            <rect x="4" y="3" width="2" height="2" fill="#ea580c" />
            <rect x="8" y="3" width="2" height="2" fill="#ea580c" />
            <rect x="4" y="8" width="2" height="1" fill="#18181b" />
            <rect x="7" y="8" width="2" height="1" fill="#18181b" />
            <rect x="6" y="9" width="1" height="1" fill="#fda4af" />
            <rect x="3" y="11" width="3" height="2" fill="#fed7aa" />
            <rect x="13" y="11" width="4" height="2" fill="#fb923c" />
          </svg>
        </div>

        {/* Animated peeking white-pink kitten bobbing gently */}
        <div className="px-cat-peek">
          <svg
            viewBox="0 0 16 14"
            shapeRendering="crispEdges"
            className="w-10 h-9 pixel-art-crisp drop-shadow-[0_2px_0_rgba(0,0,0,0.75)]"
          >
            <rect x="2" y="2" width="3" height="3" fill="#f8fafc" />
            <rect x="11" y="2" width="3" height="3" fill="#f8fafc" />
            <rect x="3" y="3" width="1" height="1" fill="#f9a8d4" />
            <rect x="12" y="3" width="1" height="1" fill="#f9a8d4" />
            <rect x="2" y="5" width="12" height="7" fill="#ffffff" />
            <rect x="3" y="4" width="10" height="8" fill="#f8fafc" />
            <g className="px-cat-blink">
              <rect x="4" y="7" width="2" height="2" fill="#18181b" />
              <rect x="10" y="7" width="2" height="2" fill="#18181b" />
              <rect x="4" y="7" width="1" height="1" fill="#ffffff" />
              <rect x="10" y="7" width="1" height="1" fill="#ffffff" />
            </g>
            <rect x="3" y="9" width="1" height="1" fill="#fbcfe8" />
            <rect x="12" y="9" width="1" height="1" fill="#fbcfe8" />
            <rect x="7" y="9" width="2" height="1" fill="#f472b6" />
            <rect x="3" y="11" width="3" height="2" fill="#e2e8f0" />
            <rect x="10" y="11" width="3" height="2" fill="#e2e8f0" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none hidden lg:flex items-end gap-1.5 absolute -top-[42px] right-3 z-10 select-none">
      {/* Animated Calico companion cat */}
      <div className="relative">
        {isDanger && (
          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-black text-white border border-black animate-bounce">
            !
          </span>
        )}
        {!isDanger && isMyTurn && (
          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[11px] text-amber-300 animate-pulse">
            ★
          </span>
        )}
        <svg
          viewBox="0 0 20 18"
          shapeRendering="crispEdges"
          className={[
            'w-12 h-11 pixel-art-crisp drop-shadow-[0_2px_0_rgba(0,0,0,0.75)]',
            isDanger ? 'px-anim-vibrate' : '',
          ].join(' ')}
        >
          <g className="px-cat-tail">
            <rect x="14" y="10" width="3" height="2" fill="#f59e0b" />
            <rect x="16" y="7" width="2" height="4" fill="#18181b" />
            <rect x="15" y="5" width="2" height="2" fill="#ffffff" />
          </g>
          <rect x="5" y="9" width="9" height="7" fill="#ffffff" />
          <rect x="10" y="10" width="4" height="4" fill="#f97316" />
          <rect x="5" y="12" width="3" height="3" fill="#27272a" />
          <rect x="4" y="3" width="10" height="7" fill="#ffffff" />
          <rect x="4" y="3" width="4" height="3" fill="#f97316" />
          <rect x="10" y="3" width="4" height="3" fill="#27272a" />
          <rect x="4" y="1" width="2" height="2" fill="#f97316" className="px-cat-ear" />
          <rect x="12" y="1" width="2" height="2" fill="#27272a" />
          {isDanger ? (
            <>
              <rect x="5" y="5" width="3" height="3" fill="#fef08a" />
              <rect x="10" y="5" width="3" height="3" fill="#fef08a" />
              <rect x="6" y="6" width="1" height="1" fill="#dc2626" />
              <rect x="11" y="6" width="1" height="1" fill="#dc2626" />
            </>
          ) : (
            <g className="px-cat-blink">
              <rect x="6" y="6" width="2" height="2" fill="#18181b" />
              <rect x="10" y="6" width="2" height="2" fill="#18181b" />
              <rect x="6" y="6" width="1" height="1" fill="#ffffff" />
              <rect x="10" y="6" width="1" height="1" fill="#ffffff" />
            </g>
          )}
          <rect x="8" y="8" width="2" height="1" fill="#fb7185" />
          <rect x="6" y="15" width="2" height="2" fill="#fde68a" />
          <rect x="10" y="15" width="2" height="2" fill="#fde68a" />
        </svg>
      </div>

      {/* Static dignified sitting black pixel cat */}
      <svg
        viewBox="0 0 16 18"
        shapeRendering="crispEdges"
        className="w-10 h-11 pixel-art-crisp drop-shadow-[0_2px_0_rgba(0,0,0,0.75)]"
      >
        <rect x="3" y="2" width="2" height="2" fill="#1e293b" />
        <rect x="11" y="2" width="2" height="2" fill="#1e293b" />
        <rect x="4" y="3" width="1" height="1" fill="#475569" />
        <rect x="11" y="3" width="1" height="1" fill="#475569" />
        <rect x="3" y="4" width="10" height="6" fill="#0f172a" />
        <rect x="5" y="6" width="2" height="2" fill="#facc15" />
        <rect x="9" y="6" width="2" height="2" fill="#facc15" />
        <rect x="6" y="6" width="1" height="2" fill="#09090b" />
        <rect x="10" y="6" width="1" height="2" fill="#09090b" />
        <rect x="4" y="10" width="8" height="1" fill="#dc2626" />
        <rect x="7" y="10" width="2" height="2" fill="#fde047" />
        <rect x="4" y="11" width="8" height="6" fill="#1e293b" />
        <rect x="6" y="12" width="4" height="4" fill="#334155" />
        <rect x="12" y="14" width="3" height="2" fill="#0f172a" />
      </svg>
    </div>
  );
}
