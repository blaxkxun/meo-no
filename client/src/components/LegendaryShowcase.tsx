import type { CardType } from '@meo-no/shared';
import { PlayingCard } from './PlayingCard';

interface CurvedPodiumTextProps {
  idPrefix: string;
  title: string;
  subtitle: string;
  titleFill: string;
  subtitleFill?: string;
  podiumGlow: string;
  ringColor: string;
}

/**
 * Frameless, high-contrast Pixel typography curved around the front arc of an
 * invisible circular 3D podium where Legendary card effects appear above.
 * ZERO rounded rectangular boxes — pure crisp outlined pixel text + subtle podium energy rim.
 */
function CurvedPodiumText({
  idPrefix,
  title,
  subtitle,
  titleFill,
  subtitleFill = '#ffffff',
  podiumGlow,
  ringColor,
}: CurvedPodiumTextProps) {
  const titleArcId = `${idPrefix}-podium-title-arc`;
  const subArcId = `${idPrefix}-podium-sub-arc`;

  return (
    <div className="relative -mt-5 w-[94vw] max-w-[700px] pointer-events-none flex flex-col items-center">
      <svg
        viewBox="0 0 700 148"
        className="w-full h-auto overflow-visible"
        aria-label={`${title} — ${subtitle}`}
      >
        <defs>
          {/* Invisible circular podium floor glow */}
          <radialGradient id={`${idPrefix}-floor-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={podiumGlow} stopOpacity="0.42" />
            <stop offset="58%" stopColor={podiumGlow} stopOpacity="0.14" />
            <stop offset="100%" stopColor={podiumGlow} stopOpacity="0" />
          </radialGradient>

          {/* Front curved arc of the circular podium for the Title */}
          <path id={titleArcId} d="M 86,28 A 268,62 0 0,0 614,28" fill="none" />
          {/* Wider concentric podium arc right underneath for the Subtitle */}
          <path id={subArcId} d="M 24,54 A 330,78 0 0,0 676,54" fill="none" />
        </defs>

        {/* Subtle invisible circular podium stage cue (soft perspective ellipse + faint dashed rim) */}
        <ellipse
          cx="350"
          cy="26"
          rx="238"
          ry="40"
          fill={`url(#${idPrefix}-floor-glow)`}
        />
        <ellipse
          cx="350"
          cy="26"
          rx="212"
          ry="33"
          fill="none"
          stroke={ringColor}
          strokeWidth="2"
          strokeDasharray="6 8"
          opacity="0.52"
        />

        {/* Curved Pixel Title — Thick crisp black outline + bright luminous fill for max contrast */}
        <text
          fill={titleFill}
          stroke="#09090b"
          strokeWidth="6.5"
          strokeLinejoin="round"
          paintOrder="stroke"
          style={{
            fontFamily: "'Baloo 2', 'Be Vietnam Pro', sans-serif",
            fontWeight: 900,
            fontSize: '30px',
            letterSpacing: '0.04em',
            filter: 'drop-shadow(0 4px 0 rgba(0,0,0,0.88))',
          }}
        >
          <textPath href={`#${titleArcId}`} startOffset="50%" textAnchor="middle">
            {title}
          </textPath>
        </text>

        {/* Curved Pixel Subtitle — Crisp readable high-contrast description curving along podium rim */}
        <text
          fill={subtitleFill}
          stroke="#09090b"
          strokeWidth="4.8"
          strokeLinejoin="round"
          paintOrder="stroke"
          style={{
            fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
            fontWeight: 800,
            fontSize: '16.5px',
            letterSpacing: '0.02em',
            filter: 'drop-shadow(0 3px 0 rgba(0,0,0,0.92))',
          }}
        >
          <textPath href={`#${subArcId}`} startOffset="50%" textAnchor="middle">
            {subtitle}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

/**
 * Animated 48x48 European Pixel Art Emperor Cat (Vua Mèo):
 * - Act 1: Walks out 2 crisp pixel steps wearing a golden crown & crimson cape
 * - Act 2: Taps royal golden scepter down onto the circular podium TWICE with floor shockwaves
 * - Act 3: Opens/closes mouth rhythmically ("ngao~ ngao~") proclaiming decree while royal aura expands!
 */
function EmperorCatSprite() {
  return (
    <div className="relative flex items-center justify-center w-[250px] h-[225px]">
      {/* Expanding Radiant Royal Emperor Aura Rings (Act 3) */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 w-44 h-44 rounded-full border-4 border-amber-300 shadow-[0_0_50px_rgba(251,191,36,0.95)] animate-king-aura" />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 w-36 h-36 rounded-full border-4 border-rose-400 shadow-[0_0_45px_rgba(244,63,94,0.9)] animate-king-aura"
        style={{ animationDelay: '130ms' }}
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 w-28 h-28 rounded-full border-4 border-dashed border-yellow-200 animate-king-aura"
        style={{ animationDelay: '260ms' }}
      />

      {/* Scepter Tap 1 & Tap 2 Floor Impact Shockwaves right beneath scepter tip */}
      <div className="pointer-events-none absolute bottom-[18px] left-[66%] w-24 h-8 rounded-full border-4 border-amber-300 shadow-[0_0_24px_rgba(250,204,21,0.95)] animate-king-ripple-1" />
      <div className="pointer-events-none absolute bottom-[18px] left-[66%] w-28 h-10 rounded-full border-4 border-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.95)] animate-king-ripple-2" />

      {/* Main Walking / Scepter-Tapping / Meowing Emperor Cat Sprite */}
      <div className="relative animate-king-stage">
        <svg
          viewBox="0 0 48 48"
          shapeRendering="crispEdges"
          className="w-[216px] h-[216px] pixel-art-crisp drop-shadow-[0_6px_0_rgba(0,0,0,0.72)]"
        >
          {/* Soft Podium Ground Shadow */}
          <rect x="11" y="43" width="24" height="3" fill="rgba(0,0,0,0.45)" />

          {/* Flowing Crimson Royal Cape (behind body) */}
          <rect x="8" y="21" width="24" height="17" fill="#9f1239" />
          <rect x="6" y="25" width="28" height="14" fill="#be123c" />
          <rect x="7" y="37" width="26" height="3" fill="#fef3c7" />
          <rect x="9" y="38" width="2" height="1" fill="#18181b" />
          <rect x="15" y="38" width="2" height="1" fill="#18181b" />
          <rect x="23" y="38" width="2" height="1" fill="#18181b" />
          <rect x="29" y="38" width="2" height="1" fill="#18181b" />

          {/* Animated Left Royal Paw/Boot (Step 1) */}
          <g className="animate-king-leg-l">
            <rect x="13" y="37" width="5" height="6" fill="#f59e0b" />
            <rect x="12" y="41" width="6" height="3" fill="#fef3c7" />
            <rect x="12" y="43" width="6" height="1" fill="#09090b" />
          </g>

          {/* Animated Right Royal Paw/Boot (Step 2) */}
          <g className="animate-king-leg-r">
            <rect x="22" y="37" width="5" height="6" fill="#ea580c" />
            <rect x="22" y="41" width="6" height="3" fill="#fef3c7" />
            <rect x="22" y="43" width="6" height="1" fill="#09090b" />
          </g>

          {/* Emperor Cat Regal Tunic & Fluffy Chest */}
          <rect x="12" y="22" width="16" height="16" fill="#e11d48" />
          <rect x="14" y="23" width="12" height="14" fill="#f43f5e" />
          <rect x="17" y="22" width="6" height="15" fill="#fef3c7" />
          {/* Golden Royal Belt & Clasp */}
          <rect x="12" y="31" width="16" height="3" fill="#eab308" />
          <rect x="18" y="30" width="4" height="5" fill="#fef08a" />
          <rect x="19" y="31" width="2" height="3" fill="#e11d48" />
          {/* White Ermine Shoulder Collar */}
          <rect x="11" y="21" width="18" height="3" fill="#ffffff" />
          <rect x="19" y="22" width="2" height="2" fill="#facc15" />

          {/* Cat Ears */}
          <rect x="11" y="8" width="5" height="6" fill="#09090b" />
          <rect x="24" y="8" width="5" height="6" fill="#09090b" />
          <rect x="12" y="9" width="4" height="5" fill="#f59e0b" />
          <rect x="24" y="9" width="4" height="5" fill="#f59e0b" />
          <rect x="13" y="10" width="2" height="3" fill="#fda4af" />
          <rect x="25" y="10" width="2" height="3" fill="#fda4af" />

          {/* Emperor Cat Head */}
          <rect x="11" y="11" width="18" height="12" fill="#09090b" />
          <rect x="12" y="12" width="16" height="10" fill="#fb923c" />
          <rect x="13" y="12" width="14" height="4" fill="#fdba74" />
          {/* Cute Forehead Tabby Crown Stripes */}
          <rect x="18" y="12" width="4" height="2" fill="#c2410c" />
          <rect x="14" y="17" width="12" height="5" fill="#fffbeb" />

          {/* Gleaming Golden Royal Crown (3 points + Ruby & Emerald Jewels) */}
          <rect x="13" y="4" width="3" height="8" fill="#09090b" />
          <rect x="18" y="2" width="4" height="10" fill="#09090b" />
          <rect x="24" y="4" width="3" height="8" fill="#09090b" />
          <rect x="13" y="7" width="14" height="5" fill="#09090b" />
          <rect x="14" y="5" width="2" height="6" fill="#facc15" />
          <rect x="19" y="3" width="2" height="8" fill="#fef08a" />
          <rect x="24" y="5" width="2" height="6" fill="#facc15" />
          <rect x="14" y="8" width="12" height="3" fill="#eab308" />
          <rect x="19" y="8" width="2" height="2" fill="#e11d48" />
          <rect x="15" y="9" width="2" height="1" fill="#22d3ee" />
          <rect x="23" y="9" width="2" height="1" fill="#22d3ee" />

          {/* Proud Glowing Royal Eyes + Eyebrows */}
          <rect x="14" y="14" width="4" height="1" fill="#7c2d12" />
          <rect x="22" y="14" width="4" height="1" fill="#7c2d12" />
          <rect x="15" y="15" width="3" height="3" fill="#18181b" />
          <rect x="22" y="15" width="3" height="3" fill="#18181b" />
          <rect x="15" y="15" width="1" height="1" fill="#fef08a" />
          <rect x="22" y="15" width="1" height="1" fill="#fef08a" />

          {/* Cute Pink Nose & Whiskers */}
          <rect x="19" y="18" width="2" height="1" fill="#fb7185" />
          <rect x="8" y="17" width="4" height="1" fill="#fef3c7" />
          <rect x="8" y="19" width="4" height="1" fill="#fef3c7" />
          <rect x="28" y="17" width="4" height="1" fill="#fef3c7" />
          <rect x="28" y="19" width="4" height="1" fill="#fef3c7" />

          {/* Closed Smile (resting) + Animated Speaking/Meowing Open Mouth (Act 3) */}
          <rect x="18" y="20" width="4" height="1" fill="#7c2d12" />
          <g className="animate-king-mouth">
            <rect x="18" y="19" width="4" height="3" fill="#881337" />
            <rect x="19" y="20" width="2" height="2" fill="#fb7185" />
            <rect x="18" y="19" width="1" height="1" fill="#ffffff" />
            <rect x="21" y="19" width="1" height="1" fill="#ffffff" />
          </g>

          {/* Animated Royal Speech Waves ("Ngao~ Ngao~") puffing from mouth */}
          <g className="animate-king-waves">
            <rect x="33" y="11" width="2" height="2" fill="#fef08a" />
            <rect x="36" y="9" width="3" height="2" fill="#fde047" />
            <rect x="35" y="14" width="4" height="2" fill="#ffffff" />
            <rect x="40" y="12" width="3" height="2" fill="#fda4af" />
            <rect x="34" y="18" width="3" height="2" fill="#fef08a" />
            <rect x="38" y="17" width="3" height="2" fill="#facc15" />
          </g>

          {/* Left Resting Paw on Hip */}
          <rect x="9" y="25" width="4" height="4" fill="#fb923c" />
          <rect x="10" y="28" width="3" height="2" fill="#fef3c7" />

          {/* Animated Right Arm + Tall Jewelled Golden Scepter (Taps Twice!) */}
          <g className="animate-king-scepter">
            {/* Scepter Golden Staff */}
            <rect x="32" y="14" width="4" height="30" fill="#09090b" />
            <rect x="33" y="15" width="2" height="28" fill="#eab308" />
            <rect x="33" y="16" width="1" height="26" fill="#fef08a" />
            {/* Scepter Ornate Top Orb & Crown Cross */}
            <rect x="30" y="8" width="8" height="8" fill="#09090b" />
            <rect x="31" y="9" width="6" height="6" fill="#facc15" />
            <rect x="32" y="10" width="4" height="4" fill="#e11d48" />
            <rect x="33" y="11" width="2" height="2" fill="#fef08a" />
            <rect x="33" y="6" width="2" height="3" fill="#fef08a" />
            {/* Cat Paw Gripping Scepter */}
            <rect x="28" y="25" width="6" height="4" fill="#fb923c" />
            <rect x="31" y="25" width="4" height="4" fill="#fef3c7" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export interface LegendaryBurstProps {
  alterBurst: { id: string; subtitle: string } | null;
  copiesBurst: { id: string; subtitle: string; copiedType?: CardType } | null;
  bargainBurst: { id: string; subtitle: string } | null;
  superCatBurst: { id: string; subtitle: string; mode: 'play' | 'draw' } | null;
}

/**
 * Unified frameless Legendary Showcase overlays:
 * Every Legendary card (Thao túng, Copy, Trả Giá, Vua mèo) displays its visual effect
 * hovering directly above an invisible circular podium ringed by curved high-contrast Pixel text.
 */
export function LegendaryShowcase({
  alterBurst,
  copiesBurst,
  bargainBurst,
  superCatBurst,
}: LegendaryBurstProps) {
  return (
    <>
      {/* 1. THAO TÚNG (ALTER_FUTURE) */}
      {alterBurst && (
        <div
          key={alterBurst.id}
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-[#07030f]/62 backdrop-blur-[5px] animate-legendary-backdrop" />
          <div className="absolute w-72 h-72 rounded-full border-4 border-fuchsia-400/80 shadow-[0_0_60px_rgba(192,132,252,0.85)] animate-arcane-ring" />
          <div
            className="absolute w-52 h-52 rounded-full border-4 border-dashed border-pink-300/90 animate-arcane-ring"
            style={{ animationDelay: '120ms' }}
          />
          <div className="relative flex flex-col items-center animate-arcane-burst">
            <div className="scale-110 z-10 drop-shadow-[0_12px_28px_rgba(192,38,211,0.75)]">
              <PlayingCard type="ALTER_FUTURE" size="md" />
            </div>
            <CurvedPodiumText
              idPrefix={`alter-${alterBurst.id}`}
              title="✨ THAO TÚNG ✨"
              subtitle={alterBurst.subtitle}
              titleFill="#fde047"
              subtitleFill="#fdf2f8"
              podiumGlow="#d946ef"
              ringColor="#f472b6"
            />
          </div>
        </div>
      )}

      {/* 2. COPY (COPIES) */}
      {copiesBurst && (
        <div
          key={copiesBurst.id}
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-[#040d14]/62 backdrop-blur-[5px] animate-legendary-backdrop" />
          <div className="absolute w-72 h-72 rounded-full border-4 border-cyan-300/85 shadow-[0_0_65px_rgba(34,211,238,0.85)] animate-mirror-ring" />
          <div
            className="absolute w-52 h-52 rotate-45 border-4 border-dashed border-white/90 shadow-[0_0_40px_rgba(255,255,255,0.65)] animate-mirror-ring"
            style={{ animationDelay: '110ms' }}
          />
          <div className="relative flex flex-col items-center animate-arcane-burst">
            <div className="relative z-10 flex items-center justify-center h-[196px] w-[220px]">
              <div className="absolute animate-mirror-split-l drop-shadow-[0_0_24px_rgba(34,211,238,0.85)]">
                <PlayingCard type="COPIES" size="md" />
              </div>
              <div className="absolute animate-mirror-split-r drop-shadow-[0_0_28px_rgba(255,255,255,0.9)]">
                <PlayingCard type={copiesBurst.copiedType ?? 'COPIES'} size="md" />
              </div>
            </div>
            <CurvedPodiumText
              idPrefix={`copies-${copiesBurst.id}`}
              title="❖ COPY ❖"
              subtitle={copiesBurst.subtitle}
              titleFill="#a5f3fc"
              subtitleFill="#ffffff"
              podiumGlow="#22d3ee"
              ringColor="#cffafe"
            />
          </div>
        </div>
      )}

      {/* 3. TRẢ GIÁ (BARGAIN) */}
      {bargainBurst && (
        <div
          key={bargainBurst.id}
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-[#0c0904]/62 backdrop-blur-[5px] animate-legendary-backdrop" />
          <div className="absolute w-72 h-72 rounded-full border-4 border-amber-300/90 shadow-[0_0_70px_rgba(250,204,21,0.9)] animate-bargain-ring" />
          <div
            className="absolute w-56 h-56 rotate-45 border-4 border-dashed border-slate-200/90 shadow-[0_0_45px_rgba(226,232,240,0.8)] animate-bargain-ring"
            style={{ animationDelay: '120ms' }}
          />
          <div className="relative flex flex-col items-center animate-arcane-burst">
            <div className="scale-110 z-10 drop-shadow-[0_12px_30px_rgba(250,204,21,0.85)]">
              <PlayingCard type="BARGAIN" size="md" />
            </div>
            <CurvedPodiumText
              idPrefix={`bargain-${bargainBurst.id}`}
              title="⚖️ TRẢ GIÁ ⚖️"
              subtitle={bargainBurst.subtitle}
              titleFill="#fef08a"
              subtitleFill="#f8fafc"
              podiumGlow="#facc15"
              ringColor="#e2e8f0"
            />
          </div>
        </div>
      )}

      {/* 4. VUA MÈO (SUPER_CAT) — Full Animated Emperor Cat 3-Act Entrance when Played! */}
      {superCatBurst && (
        <div
          key={superCatBurst.id}
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center overflow-hidden"
        >
          <div
            className={[
              'absolute inset-0 bg-[#0e040a]/65 backdrop-blur-[5px]',
              superCatBurst.mode === 'play'
                ? 'animate-legendary-backdrop-long'
                : 'animate-legendary-backdrop',
            ].join(' ')}
          />
          {superCatBurst.mode === 'play' ? (
            <div className="relative flex flex-col items-center animate-podium-long">
              <EmperorCatSprite />
              <CurvedPodiumText
                idPrefix={`king-${superCatBurst.id}`}
                title="👑 VUA MÈO TỚI! 👑"
                subtitle="Mọi người chơi đưa 1 lá mèo ngẫu nhiên"
                titleFill="#fde047"
                subtitleFill="#fff1f2"
                podiumGlow="#f43f5e"
                ringColor="#fb923c"
              />
            </div>
          ) : (
            <>
              <div className="absolute w-72 h-72 rounded-full border-4 border-rose-400/90 shadow-[0_0_70px_rgba(244,63,94,0.9)] animate-bargain-ring" />
              <div
                className="absolute w-56 h-56 rotate-45 border-4 border-dashed border-amber-300/95 shadow-[0_0_45px_rgba(253,224,71,0.8)] animate-bargain-ring"
                style={{ animationDelay: '120ms' }}
              />
              <div className="relative flex flex-col items-center animate-arcane-burst">
                <div className="scale-110 z-10 drop-shadow-[0_12px_32px_rgba(244,63,94,0.9)]">
                  <PlayingCard type="SUPER_CAT" size="md" />
                </div>
                <CurvedPodiumText
                  idPrefix={`king-draw-${superCatBurst.id}`}
                  title="👑 VUA MÈO 👑"
                  subtitle={superCatBurst.subtitle}
                  titleFill="#fde047"
                  subtitleFill="#fff1f2"
                  podiumGlow="#f43f5e"
                  ringColor="#fb923c"
                />
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
