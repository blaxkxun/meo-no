interface ArcadeDirectionTrackProps {
  direction: 1 | -1;
}

interface TrackChevron {
  x: number;
  y: number;
  /** Clockwise tangent angle in degrees (0 = pointing right) */
  cwAngle: number;
}

/**
 * Generates evenly spaced pixel chevron points around a rounded stadium track
 * hugging the inner edge of the oval felt tabletop (viewBox 700 x 320).
 */
function buildOvalTrack(): TrackChevron[] {
  const pts: TrackChevron[] = [];
  // Top straight (left -> right): 4 chevrons
  const topXs = [215, 305, 395, 485];
  for (const x of topXs) {
    pts.push({ x, y: 20, cwAngle: 0 });
  }
  // Right semi-circle arc (center 550, 160, r = 140), angles -62°, 0°, +62°
  const rightAngles = [-58, 0, 58];
  for (const deg of rightAngles) {
    const rad = (deg * Math.PI) / 180;
    pts.push({
      x: 545 + Math.cos(rad) * 136,
      y: 160 + Math.sin(rad) * 136,
      cwAngle: deg + 90,
    });
  }
  // Bottom straight (right -> left): 4 chevrons
  const botXs = [485, 395, 305, 215];
  for (const x of botXs) {
    pts.push({ x, y: 300, cwAngle: 180 });
  }
  // Left semi-circle arc (center 155, 160, r = 136), angles 122°, 180°, 238°
  const leftAngles = [122, 180, 238];
  for (const deg of leftAngles) {
    const rad = (deg * Math.PI) / 180;
    pts.push({
      x: 155 + Math.cos(rad) * 136,
      y: 160 + Math.sin(rad) * 136,
      cwAngle: deg + 90,
    });
  }
  return pts;
}

const TRACK_CHEVRONS = buildOvalTrack();
const CYCLE_SEC = 2.8; // Slow, calm arcade marquee rhythm

/**
 * Subtle arcade-cabinet style chasing LED chevron lights around the tabletop rim,
 * indicating clockwise or counter-clockwise turn direction without text clutter.
 */
export function ArcadeDirectionTrack({ direction }: ArcadeDirectionTrackProps) {
  const halfCount = TRACK_CHEVRONS.length / 2; // 2 symmetrical slow waves on opposite sides
  const ledColor = direction === 1 ? '#a7f3d0' : '#c7d2fe';
  const ledGlow =
    direction === 1
      ? 'drop-shadow(0 0 4px rgba(110, 231, 183, 0.55))'
      : 'drop-shadow(0 0 4px rgba(165, 180, 252, 0.6))';

  return (
    <svg
      viewBox="0 0 700 320"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-2.5 sm:inset-3 w-[calc(100%-20px)] sm:w-[calc(100%-24px)] h-[calc(100%-20px)] sm:h-[calc(100%-24px)] z-0 overflow-visible"
    >
      {TRACK_CHEVRONS.map((pt, i) => {
        const angle = direction === 1 ? pt.cwAngle : pt.cwAngle + 180;
        const phase = (i % halfCount) / halfCount;
        // Negative delay starts immediately without waiting; wave moves strictly in `direction`
        const delaySec =
          direction === 1 ? -(CYCLE_SEC - phase * CYCLE_SEC) : -(phase * CYCLE_SEC);

        return (
          <g key={`${direction}-${i}`} transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angle})`}>
            <g
              className="animate-arcade-led"
              style={{
                animationDuration: `${CYCLE_SEC}s`,
                animationDelay: `${delaySec.toFixed(3)}s`,
                filter: ledGlow,
              }}
            >
              {/* Crisp pixel double-chevron arrow pointing right (+X) */}
              <polygon
                points="-6,-6 -1,-6 5,0 -1,6 -6,6 0,0"
                fill={ledColor}
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
