import { memo } from 'react';
import { Lock } from 'lucide-react';
import { getCardDef, isCatCard, type CardType } from '@meo-no/shared';
import { CardArt } from './CardArt';
import { CardMiniIcon } from './CardMiniIcon';

export type CardSize = 'xs' | 'sm' | 'md' | 'lg';

interface CardBackProps {
  size?: CardSize;
  className?: string;
  label?: string;
  locked?: boolean;
  selected?: boolean;
  onClick?: () => void;
}

const SIZE_MAP: Record<CardSize, string> = {
  xs: 'w-11 h-16 text-[9px]',
  sm: 'w-[86px] h-[122px] text-[11px]',
  md: 'w-[126px] h-[178px] text-xs',
  lg: 'w-[152px] h-[216px] text-sm',
};

/**
 * Clean Pixel-art Vietnamese card back (gáy lá bài sạch, không vạch kẻ rối).
 */
export const CardBack = memo(function CardBack({
  size = 'md',
  className = '',
  label,
  locked = false,
  selected = false,
  onClick,
}: CardBackProps) {
  return (
    <div
      onClick={onClick}
      className={[
        'relative select-none overflow-hidden card-back-pattern pixel-card border-2 flex flex-col items-center justify-center transition-transform duration-150',
        SIZE_MAP[size],
        selected
          ? 'border-amber-300 ring-4 ring-amber-400/75 -translate-y-2 scale-105'
          : 'border-amber-200/90',
        onClick ? 'cursor-pointer hover:-translate-y-1' : '',
        className,
      ].join(' ')}
    >
      {/* Clean inner decorative pixel frame */}
      <div className="absolute inset-1.5 rounded-[4px] border border-amber-200/45 pointer-events-none" />

      {size !== 'xs' ? (
        <div className="flex flex-col items-center justify-center px-1.5 text-center">
          <div className="rounded-lg bg-black/25 p-1.5 mb-1.5">
            <svg
              viewBox="0 0 12 12"
              shapeRendering="crispEdges"
              className={size === 'sm' ? 'w-7 h-7 pixel-art-crisp' : 'w-10 h-10 pixel-art-crisp'}
            >
              <rect x="8" y="1" width="2" height="2" fill="#fef08a" />
              <rect x="3" y="3" width="2" height="2" fill="#fde047" />
              <rect x="7" y="3" width="2" height="2" fill="#fde047" />
              <rect x="2" y="5" width="8" height="5" fill="#18181b" />
              <rect x="3" y="4" width="6" height="7" fill="#18181b" />
              <rect x="4" y="6" width="1" height="2" fill="#fef08a" />
              <rect x="7" y="6" width="1" height="2" fill="#fef08a" />
              <rect x="5" y="9" width="2" height="1" fill="#ef4444" />
            </svg>
          </div>
          <span className="font-display text-sm tracking-wide text-amber-100 leading-none drop-shadow-[0_2px_0_rgba(0,0,0,0.65)]">
            MÈO NỔ
          </span>
          {label && (
            <span className="mt-1.5 rounded bg-black/70 px-2 py-0.5 text-[10px] font-bold text-amber-200">
              {label}
            </span>
          )}
        </div>
      ) : (
        <div className="h-3 w-3 rounded-sm bg-amber-300 border border-black" />
      )}

      {locked && (
        <div className="absolute inset-0 bg-zinc-950/75 flex flex-col items-center justify-center border-2 border-red-400">
          <Lock className={size === 'xs' ? 'w-4 h-4 text-red-400' : 'w-6 h-6 text-red-400'} />
          {size !== 'xs' && (
            <span className="mt-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
              KHÓA
            </span>
          )}
        </div>
      )}
    </div>
  );
});

interface PlayingCardProps {
  type: CardType;
  copiedType?: CardType;
  size?: CardSize;
  selected?: boolean;
  highlighted?: boolean;
  locked?: boolean;
  disabled?: boolean;
  /** Kept for caller compatibility — vertical spine text has been removed in favor of top-left pixel emblem + top card name */
  verticalSpine?: boolean;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  showHint?: boolean;
}

/**
 * Clean Pixel Art Vietnamese card face:
 * - No category/type badge ("Công", "Thủ"...) and no vertical rotated left text.
 * - Top-left square: color-coded square on regular Cat cards; larger bespoke pixel emblem square on functional cards.
 * - Card name sits cleanly in the top header right next to the emblem.
 * - Legendary cards use vibrant custom gradients WITHOUT permanent outer glow halos;
 *   hovering any card activates a pulsing legendary-style breathing aura instead.
 */
export const PlayingCard = memo(function PlayingCard({
  type,
  copiedType,
  size = 'md',
  selected = false,
  highlighted = false,
  locked = false,
  disabled = false,
  onClick,
  className = '',
  style,
  showHint = true,
}: PlayingCardProps) {
  const def = getCardDef(type);
  const copiedDef = copiedType ? getCardDef(copiedType) : null;
  const isLight = Boolean(def.isLight);
  const isCat = isCatCard(type);
  const isLegendary =
    type === 'ALTER_FUTURE' ||
    type === 'COPIES' ||
    type === 'BARGAIN' ||
    type === 'SUPER_CAT';

  const artSize =
    size === 'xs'
      ? 'w-8 h-8'
      : size === 'sm'
        ? 'w-[54px] h-[54px]'
        : size === 'lg'
          ? 'w-[108px] h-[108px]'
          : 'w-[86px] h-[86px]';

  const bgStyle: React.CSSProperties = def.bgGradient
    ? { background: def.bgGradient }
    : { backgroundColor: def.bgFrom };

  const cardBody = (
    <div
      onClick={onClick}
      style={{
        ...bgStyle,
        borderColor: selected
          ? '#fef08a'
          : highlighted
            ? '#fef08a'
            : locked
              ? '#ef4444'
              : def.border,
        color: def.textColor,
        ...style,
      }}
      title={`${def.name}: ${def.description}`}
      className={[
        'relative select-none overflow-hidden border-2 flex flex-col justify-between transition-shadow duration-100',
        isLight ? 'pixel-card-light' : 'pixel-card',
        SIZE_MAP[size],
        !selected && highlighted && !locked ? 'card-hover-legendary-aura' : '',
        onClick && !disabled ? 'cursor-pointer' : '',
        disabled && !selected ? 'opacity-70' : '',
        className,
      ].join(' ')}
    >
      {/* Animated Twinkling Pixel-Star Sparkles across Legendary card face (NO outer halo!) */}
      {isLegendary && !locked && size !== 'xs' && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {[
            { top: '16%', left: '80%', delay: '0s', dur: '1.7s', sz: 11 },
            { top: '34%', left: '12%', delay: '0.45s', dur: '1.9s', sz: 9 },
            { top: '58%', left: '84%', delay: '0.9s', dur: '1.6s', sz: 10 },
            { top: '76%', left: '14%', delay: '1.25s', dur: '2.0s', sz: 11 },
            { top: '24%', left: '48%', delay: '0.7s', dur: '2.2s', sz: 8 },
          ].map((sp, idx) => (
            <svg
              key={idx}
              viewBox="0 0 7 7"
              shapeRendering="crispEdges"
              style={{
                top: sp.top,
                left: sp.left,
                width: size === 'sm' ? Math.max(6, sp.sz - 3) : sp.sz,
                height: size === 'sm' ? Math.max(6, sp.sz - 3) : sp.sz,
                animationDelay: sp.delay,
                animationDuration: sp.dur,
              }}
              className="absolute pixel-art-crisp animate-legendary-star drop-shadow-[0_0_3px_rgba(255,255,255,0.95)]"
            >
              <rect x="3" y="0" width="1" height="7" fill="#ffffff" />
              <rect x="0" y="3" width="7" height="1" fill="#ffffff" />
              <rect x="2" y="2" width="3" height="3" fill="#fef08a" />
              <rect x="3" y="3" width="1" height="1" fill="#ffffff" />
            </svg>
          ))}
        </div>
      )}

      {/* TOP BAR: Left Identification Square (Color Square for Regular Cats / Larger Pixel Emblem for Functional Cards) + Card Name */}
      <div
        className={[
          'relative z-10 flex items-center gap-1.5 leading-none shrink-0',
          size === 'xs' ? 'p-0.5' : size === 'sm' ? 'px-1 pt-1 pb-0.5' : 'px-1.5 pt-1.5 pb-0.5',
        ].join(' ')}
      >
        {size !== 'xs' &&
          (isCat ? (
            /* Regular Cat Cards: Compact 50% smaller color-coded square */
            <span
              style={{ backgroundColor: def.accent }}
              className={[
                'shrink-0 rounded-[2px] border border-black shadow-[1px_1px_0_rgba(0,0,0,0.55)]',
                size === 'sm' ? 'w-2 h-2' : size === 'lg' ? 'w-3 h-3' : 'w-2.5 h-2.5',
              ].join(' ')}
            />
          ) : (
            /* Functional Cards: Larger crisp square with bespoke Pixel Art emblem */
            <span
              style={{
                backgroundColor: isLight ? 'rgba(15, 23, 42, 0.84)' : 'rgba(9, 9, 11, 0.52)',
                borderColor: isLight ? '#09090b' : 'rgba(255, 255, 255, 0.35)',
              }}
              className={[
                'shrink-0 rounded-[4px] border-2 flex items-center justify-center shadow-[1px_2px_0_rgba(0,0,0,0.7)]',
                size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-8 h-8' : 'w-7 h-7',
              ].join(' ')}
            >
              <CardMiniIcon
                type={type}
                className={
                  size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'
                }
              />
            </span>
          ))}

        {/* Card Name placed cleanly in top header slot (replaces removed category badge!) */}
        {size !== 'xs' && (
          <span
            className={[
              'min-w-0 flex-1 rounded-[3px] px-1 py-0.5 font-extrabold tracking-tight truncate',
              size === 'sm'
                ? 'text-[9.5px]'
                : size === 'lg'
                  ? 'text-[13px]'
                  : 'text-[11px]',
            ].join(' ')}
            style={{
              backgroundColor: isLight
                ? 'rgba(15, 23, 42, 0.12)'
                : 'rgba(0, 0, 0, 0.36)',
              color: isLight ? '#0f172a' : '#ffffff',
            }}
          >
            {def.name}
          </span>
        )}
      </div>

      {/* CENTER: High-Resolution 48x48 European Pixel Art Medallion */}
      <div
        className="relative z-10 my-auto mx-auto flex items-center justify-center rounded-xl p-1"
        style={{
          backgroundColor: isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(0, 0, 0, 0.26)',
          boxShadow: isLight
            ? 'inset 0 0 0 1px rgba(15, 23, 42, 0.14)'
            : 'inset 0 0 0 1px rgba(254, 240, 138, 0.22)',
        }}
      >
        {size !== 'xs' && (
          <>
            <span className="pointer-events-none absolute top-0.5 left-0.5 w-1 h-1 bg-amber-300/75" />
            <span className="pointer-events-none absolute top-0.5 right-0.5 w-1 h-1 bg-amber-300/75" />
            <span className="pointer-events-none absolute bottom-0.5 left-0.5 w-1 h-1 bg-amber-300/75" />
            <span className="pointer-events-none absolute bottom-0.5 right-0.5 w-1 h-1 bg-amber-300/75" />
          </>
        )}
        <CardArt type={type} className={`${artSize} pixel-art-crisp`} />
      </div>

      {/* BOTTOM: Concise Action Hint (card name is already displayed at top!) */}
      <div
        className={[
          'relative z-10 text-center flex flex-col justify-center shrink-0',
          size === 'xs'
            ? 'px-0.5 pb-0.5'
            : size === 'sm'
              ? 'px-1 pb-1 min-h-[14px]'
              : 'px-1.5 pb-1.5 min-h-[22px]',
        ].join(' ')}
      >
        {showHint && size !== 'sm' && size !== 'xs' && (
          <div
            className={[
              'text-[10px] leading-tight line-clamp-2 font-bold',
              isLight
                ? 'text-slate-900/90'
                : 'text-white/95 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]',
            ].join(' ')}
          >
            {copiedDef ? `Chép: ${copiedDef.shortName}` : def.shortHint}
          </div>
        )}
      </div>

      {/* Locked overlay (Lock 1 / Lock 2) */}
      {locked && (
        <div className="absolute inset-0 z-20 bg-zinc-950/78 flex flex-col items-center justify-center p-1.5 text-center">
          <div className="rounded-lg bg-red-600 p-1.5 border-2 border-black shadow">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <span className="mt-1.5 rounded bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
            BỊ KHÓA
          </span>
          {size !== 'sm' && (
            <span className="mt-1 text-[9px] font-semibold text-red-200 leading-tight">
              Mở khi bốc bài
            </span>
          )}
        </div>
      )}

      {/* Copied pill indicator on discard pile */}
      {copiedDef && !locked && (
        <div className="absolute top-9 right-1.5 z-20 rounded bg-cyan-300 px-1.5 py-0.5 text-[9px] font-extrabold text-cyan-950 border border-black shadow">
          → {copiedDef.shortName}
        </div>
      )}
    </div>
  );

  if (selected) {
    return (
      <div className="card-selected-wrapper">
        <div className="card-selected-inner">{cardBody}</div>
      </div>
    );
  }

  return cardBody;
});
