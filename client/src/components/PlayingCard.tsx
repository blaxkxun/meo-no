import { memo } from 'react';
import { Lock } from 'lucide-react';
import { getCardDef, type CardType } from '@meo-no/shared';
import { CardArt } from './CardArt';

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
  /** Displays a clean, high-contrast vertical Vietnamese label on the exposed left strip. */
  verticalSpine?: boolean;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  showHint?: boolean;
}

/**
 * Clean solid-color Pixel Art Vietnamese card face — zero horizontal scanlines or cluttered borders,
 * high-contrast legible Be Vietnam Pro typography.
 */
export const PlayingCard = memo(function PlayingCard({
  type,
  copiedType,
  size = 'md',
  selected = false,
  highlighted = false,
  locked = false,
  disabled = false,
  verticalSpine = false,
  onClick,
  className = '',
  style,
  showHint = true,
}: PlayingCardProps) {
  const def = getCardDef(type);
  const copiedDef = copiedType ? getCardDef(copiedType) : null;
  const isLight = Boolean(def.isLight);
  const isAlterLegendary = type === 'ALTER_FUTURE' || copiedType === 'ALTER_FUTURE';
  const isCopiesLegendary = type === 'COPIES';
  const isBargainLegendary = type === 'BARGAIN' || copiedType === 'BARGAIN';
  const isSuperCatLegendary = type === 'SUPER_CAT' || copiedType === 'SUPER_CAT';

  const artSize =
    size === 'xs'
      ? 'w-8 h-8'
      : size === 'sm'
        ? 'w-14 h-14'
        : size === 'lg'
          ? 'w-[106px] h-[106px]'
          : verticalSpine
            ? 'w-[74px] h-[74px]'
            : 'w-[80px] h-[80px]';

  const cardBody = (
    <div
      onClick={onClick}
      style={{
        backgroundColor: def.bgFrom,
        borderColor: selected
          ? '#fef08a'
          : highlighted
            ? '#ffffff'
            : locked
              ? '#ef4444'
              : isCopiesLegendary
                ? '#ccfbf1'
                : isSuperCatLegendary
                  ? '#fde047'
                  : isBargainLegendary
                    ? '#fef08a'
                    : isAlterLegendary
                      ? '#f5d0fe'
                      : def.border,
        color: def.textColor,
        ...style,
      }}
      title={`${def.name}: ${def.description}`}
      className={[
        'relative select-none overflow-hidden border-2 flex transition-shadow duration-100',
        isLight ? 'pixel-card-light' : 'pixel-card',
        isCopiesLegendary && !locked
          ? 'card-copies-legendary'
          : isSuperCatLegendary && !locked
            ? 'card-supercat-legendary'
            : isBargainLegendary && !locked
              ? 'card-bargain-legendary'
              : isAlterLegendary && !locked
                ? 'card-alter-legendary'
                : '',
        SIZE_MAP[size],
        !selected && highlighted
          ? 'ring-2 ring-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.65)]'
          : '',
        onClick && !disabled ? 'cursor-pointer' : '',
        disabled && !selected ? 'opacity-70' : '',
        className,
      ].join(' ')}
    >
      {/* Metallic top-edge light reflection when card is hovered */}
      {highlighted && !locked && size !== 'xs' && (
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-[3.5px] z-30 card-hover-top-glint" />
      )}

      {/* Legendary corner sparkle accents for ALTER_FUTURE */}
      {isAlterLegendary && !isCopiesLegendary && !locked && size !== 'xs' && (
        <>
          <span className="pointer-events-none absolute top-1 right-1.5 text-[10px] text-amber-200 animate-pulse z-10">
            ✦
          </span>
          <span className="pointer-events-none absolute bottom-10 right-1.5 text-[9px] text-fuchsia-200 animate-ping z-10">
            ✦
          </span>
        </>
      )}

      {/* Legendary golden scales-of-fate accents for BARGAIN (Trả Giá) */}
      {isBargainLegendary && !isCopiesLegendary && !locked && size !== 'xs' && (
        <>
          <span className="pointer-events-none absolute top-1 right-1.5 text-[11px] text-amber-100 animate-pulse z-10 drop-shadow-[0_0_6px_rgba(250,204,21,0.95)]">
            ★
          </span>
          <span className="pointer-events-none absolute bottom-10 right-1.5 text-[9px] text-yellow-200 animate-ping z-10">
            ✦
          </span>
          <span className="pointer-events-none absolute bottom-10 left-8 text-[9px] text-orange-200/95 animate-pulse z-10">
            ✦
          </span>
        </>
      )}

      {/* Legendary rose-gold royal crown accents for SUPER_CAT (Siêu Mèo Thường) */}
      {isSuperCatLegendary && !isCopiesLegendary && !locked && size !== 'xs' && (
        <>
          <span className="pointer-events-none absolute top-1 right-1.5 text-[11px] text-amber-200 animate-pulse z-10 drop-shadow-[0_0_6px_rgba(253,224,71,0.95)]">
            ★
          </span>
          <span className="pointer-events-none absolute bottom-10 right-1.5 text-[9px] text-pink-200 animate-ping z-10">
            ✦
          </span>
          <span className="pointer-events-none absolute bottom-10 left-8 text-[9px] text-amber-200/95 animate-pulse z-10">
            ✦
          </span>
        </>
      )}

      {/* Legendary twin mirror-glint accents for COPIES (Nhân Bản) */}
      {isCopiesLegendary && !locked && size !== 'xs' && (
        <>
          <span className="pointer-events-none absolute top-1 right-1.5 text-[11px] text-teal-100 animate-pulse z-10 drop-shadow-[0_0_6px_rgba(94,234,212,0.95)]">
            ❖
          </span>
          <span className="pointer-events-none absolute bottom-10 right-1.5 text-[9px] text-amber-200 animate-ping z-10">
            ✦
          </span>
          <span className="pointer-events-none absolute bottom-10 left-8 text-[9px] text-cyan-200/90 animate-pulse z-10">
            ✧
          </span>
        </>
      )}
      {/* Left Vertical Spine (for fanned overlapped hand — clean, spacious, readable) */}
      {verticalSpine && size !== 'xs' && (
        <div
          className="w-7 shrink-0 h-full flex flex-col items-center justify-between py-2"
          style={{
            backgroundColor: isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(0, 0, 0, 0.24)',
          }}
        >
          <span
            className="w-2.5 h-2.5 rounded-[2px] border border-black/50 shrink-0"
            style={{ backgroundColor: def.accent }}
          />
          <span
            className={[
              'vertical-card-spine font-extrabold tracking-tight leading-none text-[11px] max-h-[126px] overflow-hidden text-ellipsis whitespace-nowrap',
              isLight ? 'text-slate-900' : 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.7)]',
            ].join(' ')}
          >
            {def.name}
          </span>
          <span
            className={[
              'text-[9px] font-black leading-none',
              isLight ? 'text-slate-500' : 'text-amber-300',
            ].join(' ')}
          >
            {def.isExpansion ? '★' : '•'}
          </span>
        </div>
      )}

      {/* Main Card Content — clean flat layout, zero horizontal divider lines */}
      <div className="flex-1 min-w-0 flex flex-col justify-between p-1.5">
        {/* Top European Heraldic Group Crest (shared category name: CÔNG / THỦ / CƯỚP / TIÊN TRI...) */}
        <div className="flex items-center justify-between gap-1 leading-none">
          <span
            className="rounded px-1.5 py-0.5 font-extrabold uppercase tracking-wider truncate"
            style={{
              backgroundColor: isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(0, 0, 0, 0.36)',
              color: isLight ? '#1e293b' : '#fef08a',
              fontSize: size === 'sm' ? '8px' : '9.5px',
            }}
          >
            {def.badgeText ?? 'BÀI'}
          </span>
          {def.isExpansion && (
            <span className="text-[11px] leading-none text-amber-300 drop-shadow">✦</span>
          )}
        </div>

        {/* High-Resolution 48x48 European Pixel Art Medallion with subtle gold corner gems */}
        <div
          className="relative my-auto mx-auto flex items-center justify-center rounded-xl p-1"
          style={{
            backgroundColor: isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(0, 0, 0, 0.25)',
            boxShadow: isCopiesLegendary
              ? 'inset 0 0 0 1px rgba(153, 246, 228, 0.45), 0 0 12px rgba(45, 212, 191, 0.28)'
              : isLight
                ? 'inset 0 0 0 1px rgba(15, 23, 42, 0.12)'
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

        {/* Bottom description area:
            - When verticalSpine=true (in hand): top crest already shows shared group name and left spine shows card name,
              so bottom area displays ONLY the concise action description (no repetition of shared group name!).
            - When standalone (discard/modals): shows card's specific name + concise action hint. */}
        <div className="text-center px-0.5 min-h-[20px] flex flex-col justify-center">
          {!verticalSpine && (
            <div
              className={[
                'font-extrabold leading-snug line-clamp-1',
                size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-sm' : 'text-[11.5px]',
                isLight ? 'text-slate-900' : 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]',
              ].join(' ')}
            >
              {def.name}
            </div>
          )}
          {showHint && size !== 'sm' && size !== 'xs' && (
            <div
              className={[
                verticalSpine
                  ? 'text-[10px] leading-tight line-clamp-2 font-bold'
                  : 'mt-0.5 text-[9px] leading-tight line-clamp-1 font-semibold',
                isLight
                  ? 'text-slate-700'
                  : verticalSpine
                    ? 'text-white/95 drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]'
                    : 'text-white/85',
              ].join(' ')}
            >
              {copiedDef ? `Chép: ${copiedDef.shortName}` : def.shortHint}
            </div>
          )}
        </div>
      </div>

      {/* Locked overlay (Quấy Rối 1 / 2) */}
      {locked && (
        <div className="absolute inset-0 bg-zinc-950/78 flex flex-col items-center justify-center p-1.5 text-center">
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
        <div className="absolute top-7 right-1.5 rounded bg-teal-300 px-1.5 py-0.5 text-[9px] font-extrabold text-teal-950 border border-black shadow">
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
