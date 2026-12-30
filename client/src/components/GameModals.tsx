import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react';
import {
  ALL_GUESSABLE_CARD_TYPES,
  type CardInstance,
  type CardType,
  type GameView,
  getCardDef,
  sortHandCards,
} from '@meo-no/shared';
import { CardBack, PlayingCard } from './PlayingCard';
import { HeldCardOverlay, type HeldCardState } from './HeldCardOverlay';

/** Shared internal helper: groups identical card types into stacks with ×N badge */
function groupCardStacks(cards: CardInstance[], prioritizeBombs = false): { type: CardType; cards: CardInstance[] }[] {
  const stacks: { type: CardType; cards: CardInstance[] }[] = [];
  const stackMap = new Map<CardType, { type: CardType; cards: CardInstance[] }>();
  for (const card of cards) {
    let entry = stackMap.get(card.type);
    if (!entry) {
      entry = { type: card.type, cards: [] };
      stackMap.set(card.type, entry);
      stacks.push(entry);
    }
    entry.cards.push(card);
  }
  if (prioritizeBombs) {
    stacks.sort((a, b) => {
      if (a.type === 'EXPLODING_KITTEN' && b.type !== 'EXPLODING_KITTEN') return -1;
      if (b.type === 'EXPLODING_KITTEN' && a.type !== 'EXPLODING_KITTEN') return 1;
      return 0;
    });
  }
  return stacks;
}

/** Shared internal frameless stacked card picker grid (smart auto-scaling, ZERO scroll, ×N stack badges) */
function StackedCardPickGrid({
  cards,
  onPickCard,
  prioritizeBombs = false,
  actionVerb = 'Chọn',
}: {
  cards: CardInstance[];
  onPickCard: (cardId: string) => void;
  prioritizeBombs?: boolean;
  actionVerb?: string;
}) {
  const stacks = useMemo(
    () => groupCardStacks(cards, prioritizeBombs),
    [cards, prioritizeBombs]
  );
  // Smartly adapt card size & grid density so even 20+ unique card types fit cleanly with ZERO scrollbars
  const isVeryDense = stacks.length > 14;
  const cardSize: 'sm' | 'md' = stacks.length > 7 ? 'sm' : 'md';

  return (
    <div
      className={[
        'w-full flex items-center justify-center flex-wrap px-2',
        isVeryDense ? 'max-w-6xl gap-2.5 sm:gap-3' : 'max-w-5xl gap-4 sm:gap-5',
      ].join(' ')}
    >
      {stacks.map((stack) => {
        const count = stack.cards.length;
        const topCard = stack.cards[0];
        const def = getCardDef(stack.type);
        const isBomb = stack.type === 'EXPLODING_KITTEN';

        return (
          <div
            key={stack.type}
            onClick={() => onPickCard(topCard.id)}
            className={[
              'relative group cursor-pointer transition-transform duration-150 hover:-translate-y-2 hover:scale-105 hover:z-20',
              isVeryDense ? 'scale-[0.92]' : '',
            ].join(' ')}
            title={`${actionVerb} 1 lá ${def.name} (có ${count} lá)`}
          >
            {count >= 3 && (
              <div
                style={{
                  backgroundColor: def.bgTo,
                  borderColor: def.border,
                }}
                className="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[6px] border-2 opacity-75 shadow"
              />
            )}
            {count >= 2 && (
              <div
                style={{
                  backgroundColor: def.bgTo,
                  borderColor: def.border,
                }}
                className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-[6px] border-2 opacity-90 shadow"
              />
            )}

            <div className="relative">
              <PlayingCard
                type={topCard.type}
                size={cardSize}
                className={
                  isBomb
                    ? 'ring-4 ring-orange-400 shadow-[0_0_26px_rgba(249,115,22,0.85)] group-hover:ring-amber-200'
                    : 'group-hover:ring-4 group-hover:ring-white/90'
                }
              />

              {isBomb && (
                <span className="pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-20 rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-black text-white border border-black shadow whitespace-nowrap">
                  💣 Lén nhét lại!
                </span>
              )}

              {count > 1 && (
                <span className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 rounded-lg bg-amber-400 px-2 py-0.5 text-xs font-black text-zinc-950 border-2 border-black shadow-[2px_2px_0_#000]">
                  ×{count}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* 1. Peek Modal (Short Future 1 / See Future 3) — Frameless frosted overlay style */
export function PeekModal({
  title,
  cards,
  onClose,
}: {
  title: string;
  cards: CardInstance[];
  onClose: () => void;
}) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-black/78 backdrop-blur-md"
    >
      <div className="w-full max-w-2xl text-center mb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/25 px-3.5 py-1 text-xs font-extrabold text-pink-200 border border-pink-300/40 mb-2.5 shadow">
          <Sparkles className="w-3.5 h-3.5" /> Chỉ mình bạn nhìn thấy
        </div>
        <h3 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.9)]">
          {title}
        </h3>
        <p className="text-sm font-semibold text-white/90 mt-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          Từ trái sang phải là thứ tự từ <strong className="text-pink-300">đỉnh sấp bài</strong> xuống.
        </p>
      </div>

      <div className="flex items-center justify-center gap-5 sm:gap-7 flex-wrap mb-7">
        {cards.map((c, idx) => (
          <div key={c.id} className="flex flex-col items-center gap-2.5">
            <span
              className={[
                'rounded-lg px-3 py-0.5 text-xs font-extrabold border-2 border-black shadow-[2px_2px_0_#000]',
                idx === 0 ? 'bg-pink-400 text-zinc-950' : 'bg-zinc-800/95 text-pink-200',
              ].join(' ')}
            >
              #{idx + 1} {idx === 0 ? '• ĐỈNH' : ''}
            </span>
            <PlayingCard type={c.type} size="md" />
          </div>
        ))}
      </div>

      <button
        onClick={onClose}
        className="pixel-btn bg-pink-500 px-8 py-3 text-sm sm:text-base font-extrabold text-white cursor-pointer"
      >
        Đã nhớ, đóng lại
      </button>
    </div>
  );
}

/* 2. Alter the Future (5 cards 3D pointer drag + live push-insert reorder + 15s max timer) */
export function AlterFutureModal({
  cards,
  endsAt,
  durationSeconds,
  onConfirm,
}: {
  cards: CardInstance[];
  endsAt: number;
  durationSeconds: number;
  onConfirm: (orderedIds: string[]) => void;
}) {
  const [ordered, setOrdered] = useState<CardInstance[]>(cards);
  const [dragState, setDragState] = useState<{
    sourceIdx: number;
    insertIdx: number;
    card: CardInstance;
  } | null>(null);
  const [nowMs, setNowMs] = useState(Date.now());

  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const orderedRef = useRef<CardInstance[]>(ordered);
  orderedRef.current = ordered;

  useEffect(() => {
    setOrdered(cards);
  }, [cards]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 80);
    return () => window.clearInterval(id);
  }, []);

  const remainMs = Math.max(0, endsAt - nowMs);
  const remainSec = (remainMs / 1000).toFixed(1);
  const pct = Math.min(100, (remainMs / (durationSeconds * 1000)) * 100);
  const urgent = remainMs <= 5000;

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= ordered.length) return;
    setOrdered((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  // Compute live push-shifted card order while dragging (pushes neighbors aside instead of swapping!)
  const displayedOrder: CardInstance[] = (() => {
    if (!dragState) return ordered;
    const withoutDragged = ordered.filter((c) => c.id !== dragState.card.id);
    const clampedIdx = Math.max(0, Math.min(withoutDragged.length, dragState.insertIdx));
    return [
      ...withoutDragged.slice(0, clampedIdx),
      dragState.card,
      ...withoutDragged.slice(clampedIdx),
    ];
  })();

  const handleCardPointerDown = (e: React.PointerEvent, sourceIdx: number) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();

    const currentOrdered = orderedRef.current;
    const card = currentOrdered[sourceIdx];
    if (!card) return;

    const slotCenters = slotRefs.current
      .slice(0, currentOrdered.length)
      .map((el) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return r.left + r.width / 2;
      });

    pointerRef.current = { x: e.clientX, y: e.clientY };
    let currentInsertIdx = sourceIdx;

    setDragState({
      sourceIdx,
      insertIdx: sourceIdx,
      card,
    });

    const computeInsertIdx = (clientX: number, prevIdx: number): number => {
      let bestIdx = prevIdx;
      const prevCenter = slotCenters[prevIdx] ?? 0;
      const prevDist = Math.abs(clientX - prevCenter);
      let bestDist = prevDist;
      for (let i = 0; i < slotCenters.length; i++) {
        const d = Math.abs(clientX - slotCenters[i]);
        // 16px hysteresis deadzone prevents back-and-forth jitter near slot midpoints
        if (i !== prevIdx && d + 16 < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    };

    const onPointerMove = (ev: PointerEvent) => {
      pointerRef.current = { x: ev.clientX, y: ev.clientY };
      const nextIdx = computeInsertIdx(ev.clientX, currentInsertIdx);
      if (nextIdx !== currentInsertIdx) {
        currentInsertIdx = nextIdx;
        setDragState((prev) => (prev ? { ...prev, insertIdx: nextIdx } : prev));
      }
    };

    const finish = (commit: boolean) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);

      if (commit && currentInsertIdx !== sourceIdx) {
        setOrdered((prev) => {
          const without = prev.filter((c) => c.id !== card.id);
          const idx = Math.max(0, Math.min(without.length, currentInsertIdx));
          return [...without.slice(0, idx), card, ...without.slice(idx)];
        });
      }
      setDragState(null);
    };

    const onPointerUp = () => finish(true);
    const onPointerCancel = () => finish(false);

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
  };

  // Memoize heldState by dragged card identity so 80ms countdown ticks & slot changes NEVER recreate it
  const draggedCard = dragState?.card ?? null;
  const heldState: HeldCardState | null = useMemo(() => {
    if (!draggedCard) return null;
    return {
      cards: [draggedCard],
      ids: [draggedCard.id],
      startX: pointerRef.current.x,
      startY: pointerRef.current.y,
      isOverValidZone: true,
    };
  }, [draggedCard]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-black/78 backdrop-blur-md select-none"
    >
      {/* 60fps Pseudo-3D Held Card Overlay shared with tabletop hand drag */}
      <HeldCardOverlay held={heldState} pointerRef={pointerRef} />

      {/* Clean frameless high-contrast header & 15s countdown */}
      <div className="w-full max-w-2xl text-center mb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/25 px-3.5 py-1 text-xs font-extrabold text-fuchsia-200 border border-fuchsia-300/40 mb-2 shadow">
          <Sparkles className="w-3.5 h-3.5" /> Lá huyền thoại • Sắp Đặt Tương Lai
        </div>

        <div className="flex items-center justify-center gap-3 mb-1.5">
          <h3 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.9)]">
            Sắp Xếp {ordered.length} Lá Đỉnh
          </h3>
          <span
            className={[
              'rounded-lg px-3 py-1 text-sm font-pixel border-2 border-black shadow-[2px_2px_0_#000]',
              urgent ? 'bg-red-600 text-white animate-pulse' : 'bg-fuchsia-400 text-zinc-950',
            ].join(' ')}
          >
            ⏱ {remainSec}s
          </span>
        </div>

        <p className="text-sm font-semibold text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          <strong className="text-amber-300">Giữ & kéo lá bài</strong> để chèn đẩy vào vị trí mới (hoặc bấm mũi tên). Vị trí{' '}
          <strong className="text-fuchsia-300">#1</strong> là lá bị bốc tiếp theo.
        </p>

        <div className="mx-auto mt-3 h-2 w-full max-w-md bg-white/15 border border-black/80 overflow-hidden rounded-full">
          <div
            className={[
              'h-full transition-all duration-75',
              urgent ? 'bg-red-500' : 'bg-gradient-to-r from-fuchsia-400 to-amber-300',
            ].join(' ')}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Floating cards with live push-apart insertion slots */}
      <div className="w-full max-w-5xl flex items-start justify-center gap-3 sm:gap-5 flex-wrap mb-7">
        {displayedOrder.map((c, idx) => {
          const isPlaceholder = dragState?.card.id === c.id;
          return (
            <div
              key={isPlaceholder ? '__drop_slot__' : c.id}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              onPointerDown={(e) => {
                if (!dragState) handleCardPointerDown(e, idx);
              }}
              className="flex flex-col items-center gap-2.5 p-1.5 touch-none transition-transform duration-150"
            >
              <span
                className={[
                  'rounded-lg px-3 py-0.5 text-xs font-extrabold border-2 border-black shadow-[2px_2px_0_#000]',
                  idx === 0
                    ? 'bg-amber-400 text-zinc-950'
                    : isPlaceholder
                      ? 'bg-fuchsia-400 text-zinc-950'
                      : 'bg-zinc-800/95 text-fuchsia-200',
                ].join(' ')}
              >
                #{idx + 1} {idx === 0 ? '• BỐC TRƯỚC' : ''}
              </span>

              {isPlaceholder ? (
                <div className="w-[126px] h-[178px] rounded-[8px] border-2 border-dashed border-amber-300 bg-fuchsia-500/20 shadow-[0_0_24px_rgba(250,204,21,0.4)] flex flex-col items-center justify-center text-center px-2">
                  <span className="text-xs font-extrabold text-amber-200">
                    Chèn vào #{idx + 1}
                  </span>
                </div>
              ) : (
                <div className="cursor-grab active:cursor-grabbing hover:-translate-y-1 transition-transform">
                  <PlayingCard
                    type={c.type}
                    size="md"
                    className="shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
                  />
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0 || Boolean(dragState)}
                  onClick={() => move(idx, -1)}
                  className="pixel-btn bg-zinc-800 p-1.5 text-amber-100 disabled:opacity-30 cursor-pointer"
                  title="Đưa lên trước"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === ordered.length - 1 || Boolean(dragState)}
                  onClick={() => move(idx, 1)}
                  className="pixel-btn bg-zinc-800 p-1.5 text-amber-100 disabled:opacity-30 cursor-pointer"
                  title="Đưa ra sau"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button
        disabled={Boolean(dragState)}
        onClick={() => onConfirm(ordered.map((c) => c.id))}
        className="pixel-btn inline-flex items-center gap-2 bg-gradient-to-r from-fuchsia-500 to-purple-500 px-8 py-3 text-sm sm:text-base font-extrabold text-white disabled:opacity-50 cursor-pointer"
      >
        <Check className="w-4 h-4" /> Xác nhận thứ tự mới
      </button>
    </div>
  );
}

/* 3. Shared Frameless Hover-to-Pick Deck Insert Overlay (DefuseInsertModal & BargainInsertModal) */
function DeckInsertModal({
  badgeText,
  title,
  subtitle,
  confirmPrefix,
  theme,
  previewCardType,
  deckSize,
  endsAt,
  durationSeconds,
  onConfirm,
}: {
  badgeText: string;
  title: string;
  subtitle: string;
  confirmPrefix: string;
  theme: 'emerald' | 'amber';
  previewCardType: CardType;
  deckSize: number;
  endsAt: number;
  durationSeconds: number;
  onConfirm: (pos: number) => void;
}) {
  const [hoveredPos, setHoveredPos] = useState(0);
  const [isHoveringTrack, setIsHoveringTrack] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHoveredPos(0);
    setIsHoveringTrack(false);
  }, [endsAt]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 80);
    return () => window.clearInterval(id);
  }, []);

  const remainMs = Math.max(0, endsAt - nowMs);
  const remainSec = (remainMs / 1000).toFixed(1);
  const pct = Math.min(100, (remainMs / (durationSeconds * 1000)) * 100);
  const urgent = remainMs <= 3000;
  const isAmber = theme === 'amber';

  const computePosFromClientX = (clientX: number): number => {
    if (deckSize <= 0 || !trackRef.current) return 0;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * deckSize);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsHoveringTrack(true);
    setHoveredPos(computePosFromClientX(e.clientX));
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const pickedPos = computePosFromClientX(e.clientX);
    onConfirm(pickedPos);
  };

  // Render clean visual slices representing the draw pile (capped so dense decks stay crisp & uncluttered)
  const visualSlices = Math.max(1, Math.min(deckSize, 26));
  const splitPct = deckSize > 0 ? (hoveredPos / deckSize) * 100 : 0;
  const splitSliceIdx = deckSize > 0 ? Math.round((hoveredPos / deckSize) * visualSlices) : 0;

  const posText =
    hoveredPos === 0
      ? 'ĐỈNH (#1)'
      : hoveredPos === deckSize
        ? `ĐÁY (#${deckSize + 1})`
        : `Vị trí #${hoveredPos + 1} / ${deckSize + 1}`;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-black/78 backdrop-blur-md select-none"
    >
      {/* Clean Frameless Header (matches FavorGive / BargainPick / AlterFuture style) */}
      <div className="w-full max-w-2xl text-center mb-5">
        <div
          className={[
            'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold border mb-2 shadow',
            isAmber
              ? 'bg-amber-500/25 text-amber-200 border-amber-300/45'
              : 'bg-emerald-500/25 text-emerald-200 border-emerald-300/45',
          ].join(' ')}
        >
          {badgeText}
        </div>

        <div className="flex items-center justify-center gap-3 mb-1.5">
          <h3 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.9)]">
            {title}
          </h3>
          <span
            className={[
              'rounded-lg px-3 py-1 text-sm font-pixel border-2 border-black shadow-[2px_2px_0_#000]',
              urgent
                ? 'bg-red-600 text-white animate-pulse'
                : isAmber
                  ? 'bg-amber-400 text-zinc-950'
                  : 'bg-emerald-400 text-emerald-950',
            ].join(' ')}
          >
            ⏱ {remainSec}s
          </span>
        </div>

        <p className="text-sm font-semibold text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          {subtitle}
        </p>

        <div className="mx-auto mt-3 h-2 w-full max-w-md bg-white/15 border border-black/80 overflow-hidden rounded-full">
          <div
            className={[
              'h-full transition-all duration-75',
              urgent
                ? 'bg-red-500'
                : isAmber
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-200'
                  : 'bg-gradient-to-r from-emerald-400 to-teal-200',
            ].join(' ')}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Fast 1-Click Top / Bottom Shortcuts */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <button
          type="button"
          onClick={() => onConfirm(0)}
          onMouseEnter={() => setHoveredPos(0)}
          className={[
            'pixel-btn px-5 py-2.5 text-sm font-black cursor-pointer transition-transform hover:-translate-y-0.5',
            isAmber ? 'bg-amber-400 text-zinc-950' : 'bg-emerald-400 text-emerald-950',
          ].join(' ')}
        >
          ▲ Đặt ngay ĐỈNH (#1)
        </button>

        {deckSize > 0 && (
          <button
            type="button"
            onClick={() => onConfirm(deckSize)}
            onMouseEnter={() => setHoveredPos(deckSize)}
            className="pixel-btn bg-zinc-800 px-5 py-2.5 text-sm font-extrabold text-amber-100 cursor-pointer transition-transform hover:-translate-y-0.5 hover:bg-zinc-700"
          >
            ▼ Đặt ngay ĐÁY (#{deckSize + 1})
          </button>
        )}
      </div>

      {/* Frameless Interactive Hover-to-Pick Deck Track */}
      <div className="w-full max-w-4xl px-4 sm:px-8">
        <div
          ref={trackRef}
          onPointerMove={handleTrackPointerMove}
          onPointerLeave={() => setIsHoveringTrack(false)}
          onClick={handleTrackClick}
          className="relative h-56 sm:h-60 w-full flex items-end justify-center pb-5 cursor-pointer touch-none"
          title="Di chuột để chọn vị trí và bấm để nhét bài vào sấp"
        >
          {/* Floating Card & Position Indicator riding smoothly over the hovered gap */}
          <div
            style={{ left: `${splitPct}%` }}
            className="pointer-events-none absolute top-0 -translate-x-1/2 z-30 flex flex-col items-center transition-[left] duration-75 ease-out"
          >
            <span
              className={[
                'mb-1.5 rounded-full px-3 py-0.5 text-xs font-black border-2 border-black shadow whitespace-nowrap',
                isAmber ? 'bg-amber-400 text-zinc-950' : 'bg-emerald-400 text-emerald-950',
              ].join(' ')}
            >
              {posText}
            </span>
            <div className="scale-[0.82] origin-top drop-shadow-[0_10px_24px_rgba(0,0,0,0.85)]">
              <PlayingCard
                type={previewCardType}
                size="sm"
                showHint={false}
                className={
                  isAmber
                    ? 'ring-2 ring-amber-300'
                    : 'ring-2 ring-emerald-300'
                }
              />
            </div>
            {/* Glowing insertion pointer beam */}
            <div
              className={[
                'w-1 h-14 -mt-3 rounded-full shadow-lg',
                isAmber
                  ? 'bg-gradient-to-b from-amber-300 via-yellow-200 to-transparent shadow-amber-400/80'
                  : 'bg-gradient-to-b from-emerald-300 via-teal-200 to-transparent shadow-emerald-400/80',
              ].join(' ')}
            />
          </div>

          {/* Horizontal Row of Deck Card Slices that visibly part open at hovered slot */}
          <div className="relative w-full h-24 flex items-center justify-between gap-1 sm:gap-1.5 px-1">
            {deckSize === 0 ? (
              <div className="mx-auto text-sm font-bold text-white/60">
                Sấp bài đang trống — bấm để đặt làm lá duy nhất (#1)
              </div>
            ) : (
              Array.from({ length: visualSlices }).map((_, i) => {
                const isBeforeGap = i < splitSliceIdx;
                const shiftX = isBeforeGap ? -8 : 8;
                const isEdge = i === splitSliceIdx - 1 || i === splitSliceIdx;
                return (
                  <div
                    key={i}
                    style={{
                      transform: `translateX(${shiftX}px)${isEdge && isHoveringTrack ? ' translateY(-5px)' : ''}`,
                    }}
                    className={[
                      'flex-1 h-20 sm:h-24 rounded-[4px] card-back-pattern border transition-transform duration-100 ease-out shadow-[2px_3px_0_rgba(0,0,0,0.75)]',
                      isEdge
                        ? isAmber
                          ? 'border-amber-300 ring-1 ring-amber-300/70'
                          : 'border-emerald-300 ring-1 ring-emerald-300/70'
                        : 'border-amber-200/45 opacity-85',
                    ].join(' ')}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Clean axis hint line */}
        <div className="flex items-center justify-between text-xs font-extrabold text-white/80 mt-1 px-1">
          <span className={isAmber ? 'text-amber-300' : 'text-emerald-300'}>#1 • ĐỈNH SẤP BÀI</span>
          <span className="text-white/65 font-semibold hidden sm:inline">
            Di chuột trên sấp bài để chọn khe — bấm trực tiếp để nhét vào!
          </span>
          <span className="text-white/80">#{deckSize + 1} • ĐÁY SẤP BÀI</span>
        </div>
      </div>

      {/* Clean single confirm button synced with hovered position */}
      <button
        onClick={() => onConfirm(hoveredPos)}
        className={[
          'mt-6 pixel-btn px-8 py-3 text-sm sm:text-base font-black cursor-pointer',
          isAmber ? 'bg-amber-400 text-zinc-950' : 'bg-emerald-400 text-emerald-950',
        ].join(' ')}
      >
        {confirmPrefix} vào {posText}
      </button>
    </div>
  );
}

/* 3a. Defuse Insert Modal (15s timer, defaults to top #1) */
export function DefuseInsertModal({
  deckSize,
  endsAt,
  durationSeconds,
  onConfirm,
}: {
  deckSize: number;
  endsAt: number;
  durationSeconds: number;
  onConfirm: (pos: number) => void;
}) {
  return (
    <DeckInsertModal
      badgeText="🛡️ Đã Gỡ Bom thành công!"
      title="Gài lại Mèo Nổ vào sấp bài"
      subtitle="Chọn nhanh ĐỈNH / ĐÁY hoặc di chuột trên sấp bài rồi bấm để gài chính xác (hết 15s tự đặt Đỉnh)."
      confirmPrefix="🔒 Gài Mèo Nổ"
      theme="emerald"
      previewCardType="EXPLODING_KITTEN"
      deckSize={deckSize}
      endsAt={endsAt}
      durationSeconds={durationSeconds}
      onConfirm={onConfirm}
    />
  );
}

/* 3b. Bargain Insert Modal (15s timer, secretly slip chosen card into any position in deck) */
export function BargainInsertModal({
  chosenCard,
  deckSize,
  endsAt,
  durationSeconds,
  onConfirm,
}: {
  chosenCard?: CardInstance;
  deckSize: number;
  endsAt: number;
  durationSeconds: number;
  onConfirm: (pos: number) => void;
}) {
  const isBomb = chosenCard?.type === 'EXPLODING_KITTEN';
  const cardLabel = chosenCard ? getCardDef(chosenCard.type).name : 'lá bài';
  return (
    <DeckInsertModal
      badgeText={isBomb ? '💣 Trả Giá • Lén giấu Mèo Nổ!' : '⚖️ Trả Giá • Bước 2/2'}
      title={`Nhét [${cardLabel}] vào sấp bài`}
      subtitle={
        isBomb
          ? 'Đối thủ sẽ KHÔNG biết bạn lén nhét Mèo Nổ! Chọn nhanh Đỉnh/Đáy hoặc di chuột chọn khe.'
          : 'Chọn nhanh ĐỈNH / ĐÁY hoặc di chuột trên sấp bài rồi bấm để nhét lại (hết 15s tự đặt Đỉnh).'
      }
      confirmPrefix={isBomb ? '🤫 Lén nhét Mèo Nổ' : `⚖️ Nhét [${cardLabel}]`}
      theme="amber"
      previewCardType={chosenCard?.type ?? 'BARGAIN'}
      deckSize={deckSize}
      endsAt={endsAt}
      durationSeconds={durationSeconds}
      onConfirm={onConfirm}
    />
  );
}

/* 4. Draw Random Modal — Frameless frosted overlay + smart hover-to-pick deck bar (matches DeckInsertModal) */
export function DrawRandomModal({
  deckSize,
  onPick,
}: {
  deckSize: number;
  onPick: (pos: number) => void;
}) {
  const maxIdx = Math.max(0, deckSize - 1);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [isHoveringTrack, setIsHoveringTrack] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHoveredIdx(0);
    setIsHoveringTrack(false);
  }, [deckSize]);

  const computeIdxFromClientX = (clientX: number): number => {
    if (maxIdx <= 0 || !trackRef.current) return 0;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * maxIdx);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsHoveringTrack(true);
    setHoveredIdx(computeIdxFromClientX(e.clientX));
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    onPick(computeIdxFromClientX(e.clientX));
  };

  const visualSlices = Math.max(1, Math.min(deckSize, 26));
  const pointerPct = maxIdx > 0 ? (hoveredIdx / maxIdx) * 100 : 50;
  const activeSliceIdx =
    maxIdx > 0 ? Math.round((hoveredIdx / maxIdx) * (visualSlices - 1)) : 0;

  const posText =
    hoveredIdx === 0
      ? `Lá #1 • ĐỈNH`
      : hoveredIdx === maxIdx
        ? `Lá #${deckSize} • ĐÁY`
        : `Lá #${hoveredIdx + 1} / ${deckSize}`;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-black/78 backdrop-blur-md select-none"
    >
      {/* Clean Frameless Header */}
      <div className="w-full max-w-2xl text-center mb-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/25 px-3.5 py-1 text-xs font-extrabold text-emerald-200 border border-emerald-300/45 mb-2 shadow">
          🎲 Bốc Ngẫu Nhiên ({deckSize} lá trong sấp)
        </div>

        <h3 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.9)]">
          Chọn 1 Lá Trong Sấp Bài
        </h3>

        <p className="text-sm font-semibold text-white/90 mt-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          Chọn nhanh <strong className="text-emerald-300">ĐỈNH / GIỮA / ĐÁY / NGẪU NHIÊN</strong> hoặc di chuột lướt trên sấp bài rồi bấm để bốc ngay!
        </p>
      </div>

      {/* Smart 1-Click Quick-Pick Bar */}
      <div className="flex items-center justify-center flex-wrap gap-3 mb-6">
        <button
          type="button"
          onClick={() => onPick(0)}
          onMouseEnter={() => setHoveredIdx(0)}
          className="pixel-btn bg-emerald-400 px-4 py-2 text-xs sm:text-sm font-black text-emerald-950 cursor-pointer transition-transform hover:-translate-y-0.5"
        >
          ▲ Bốc ĐỈNH (#1)
        </button>

        {deckSize >= 3 && (
          <button
            type="button"
            onClick={() => onPick(Math.floor(deckSize / 2))}
            onMouseEnter={() => setHoveredIdx(Math.floor(deckSize / 2))}
            className="pixel-btn bg-zinc-800 px-4 py-2 text-xs sm:text-sm font-extrabold text-emerald-200 cursor-pointer transition-transform hover:-translate-y-0.5 hover:bg-zinc-700"
          >
            ◆ Bốc GIỮA (#{Math.floor(deckSize / 2) + 1})
          </button>
        )}

        {deckSize >= 2 && (
          <button
            type="button"
            onClick={() => onPick(maxIdx)}
            onMouseEnter={() => setHoveredIdx(maxIdx)}
            className="pixel-btn bg-zinc-800 px-4 py-2 text-xs sm:text-sm font-extrabold text-amber-100 cursor-pointer transition-transform hover:-translate-y-0.5 hover:bg-zinc-700"
          >
            ▼ Bốc ĐÁY (#{deckSize})
          </button>
        )}

        {deckSize >= 2 && (
          <button
            type="button"
            onClick={() => onPick(Math.floor(Math.random() * deckSize))}
            className="pixel-btn bg-amber-400 px-4 py-2 text-xs sm:text-sm font-black text-zinc-950 cursor-pointer transition-transform hover:-translate-y-0.5"
          >
            🎲 Bốc Bất Kỳ!
          </button>
        )}
      </div>

      {/* Frameless Smart Interactive Hover-to-Pick Deck Track */}
      <div className="w-full max-w-4xl px-4 sm:px-8">
        <div
          ref={trackRef}
          onPointerMove={handleTrackPointerMove}
          onPointerLeave={() => setIsHoveringTrack(false)}
          onClick={handleTrackClick}
          className="relative h-56 sm:h-60 w-full flex items-end justify-center pb-5 cursor-pointer touch-none"
          title="Di chuột để chọn vị trí lá bài và bấm để bốc ngay"
        >
          {/* Floating Card-Back & Live Index Indicator riding smoothly above cursor */}
          <div
            style={{ left: `${pointerPct}%` }}
            className="pointer-events-none absolute top-0 -translate-x-1/2 z-30 flex flex-col items-center transition-[left] duration-75 ease-out"
          >
            <span className="mb-1.5 rounded-full bg-emerald-400 px-3 py-0.5 text-xs font-black text-emerald-950 border-2 border-black shadow whitespace-nowrap">
              {posText}
            </span>
            <div className="scale-[0.82] origin-top drop-shadow-[0_10px_24px_rgba(0,0,0,0.85)]">
              <CardBack
                size="sm"
                className="ring-2 ring-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.75)]"
              />
            </div>
            <div className="w-1 h-14 -mt-3 rounded-full bg-gradient-to-b from-emerald-300 via-teal-200 to-transparent shadow-lg shadow-emerald-400/80" />
          </div>

          {/* Horizontal Row of Deck Card Slices — hovered card pops upward cleanly! */}
          <div className="relative w-full h-24 flex items-center justify-between gap-1 sm:gap-1.5 px-1">
            {Array.from({ length: visualSlices }).map((_, i) => {
              const isSelectedSlice = i === activeSliceIdx;
              const isNeighbor = Math.abs(i - activeSliceIdx) === 1;
              const liftY = isSelectedSlice ? -16 : isNeighbor && isHoveringTrack ? -6 : 0;
              return (
                <div
                  key={i}
                  style={{
                    transform: `translateY(${liftY}px)${isSelectedSlice ? ' scale(1.08)' : ''}`,
                  }}
                  className={[
                    'flex-1 h-20 sm:h-24 rounded-[4px] card-back-pattern border transition-transform duration-100 ease-out shadow-[2px_3px_0_rgba(0,0,0,0.75)]',
                    isSelectedSlice
                      ? 'border-emerald-300 ring-2 ring-emerald-300 shadow-[0_0_18px_rgba(52,211,153,0.85)] z-10'
                      : isNeighbor && isHoveringTrack
                        ? 'border-amber-200/80 opacity-95'
                        : 'border-amber-200/45 opacity-80',
                  ].join(' ')}
                />
              );
            })}
          </div>
        </div>

        {/* Clean axis hint line */}
        <div className="flex items-center justify-between text-xs font-extrabold text-white/80 mt-1 px-1">
          <span className="text-emerald-300">#1 • ĐỈNH SẤP BÀI</span>
          <span className="text-white/65 font-semibold hidden sm:inline">
            Di chuột lướt chọn lá muốn rút — bấm trực tiếp để bốc!
          </span>
          <span className="text-white/80">#{deckSize} • ĐÁY SẤP BÀI</span>
        </div>
      </div>

      {/* Clean single confirm button synced with hovered card */}
      <button
        onClick={() => onPick(hoveredIdx)}
        className="mt-6 pixel-btn bg-emerald-400 px-8 py-3 text-sm sm:text-base font-black text-emerald-950 cursor-pointer"
      >
        🎲 Bốc ngay {posText}
      </button>
    </div>
  );
}

/* 5. Favor Give Modal — Frameless frosted overlay, stacked duplicates with xCount, zero scroll, 15s timer */
export function FavorGiveModal({
  requesterName,
  myHand,
  availableIds,
  endsAt,
  durationSeconds,
  onGive,
}: {
  requesterName: string;
  myHand: CardInstance[];
  availableIds: string[];
  endsAt: number;
  durationSeconds: number;
  onGive: (cardId: string) => void;
}) {
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 80);
    return () => window.clearInterval(id);
  }, []);

  const selectable = useMemo(() => {
    const allowedSet = new Set(availableIds);
    return myHand.filter((c) => allowedSet.has(c.id));
  }, [myHand, availableIds]);

  const remainMs = Math.max(0, endsAt - nowMs);
  const remainSec = (remainMs / 1000).toFixed(1);
  const pct = Math.min(100, (remainMs / (durationSeconds * 1000)) * 100);
  const urgent = remainMs <= 5000;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-black/78 backdrop-blur-md"
    >
      <div className="w-full max-w-2xl text-center mb-5">
        <div className="flex items-center justify-center gap-3 mb-2">
          <h3 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.9)]">
            Bị Xin Xỏ!
          </h3>
          <span
            className={[
              'rounded-lg px-3 py-1 text-sm font-pixel border-2 border-black shadow-[2px_2px_0_#000]',
              urgent ? 'bg-red-600 text-white animate-pulse' : 'bg-amber-400 text-zinc-950',
            ].join(' ')}
          >
            ⏱ {remainSec}s
          </span>
        </div>

        <p className="text-sm sm:text-base font-semibold text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          <strong className="text-amber-300">{requesterName}</strong> đang xin bài — hãy bấm chọn{' '}
          <strong className="text-amber-200">1 lá bài</strong> bên dưới để đưa cho họ!
        </p>

        <div className="mx-auto mt-3 h-2 w-full max-w-md bg-white/15 border border-black/80 overflow-hidden rounded-full">
          <div
            className={[
              'h-full transition-all duration-75',
              urgent ? 'bg-red-500' : 'bg-amber-400',
            ].join(' ')}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <StackedCardPickGrid cards={selectable} onPickCard={onGive} actionVerb="Đưa" />
    </div>
  );
}

/* 6. Bargain Pick Modal — Frameless frosted overlay, stacked ×N duplicates, 8s countdown to pick 1 card to return */
export function BargainPickModal({
  myHand,
  drawnCards,
  endsAt,
  durationSeconds,
  onPick,
}: {
  myHand: CardInstance[];
  drawnCards: CardInstance[];
  endsAt: number;
  durationSeconds: number;
  onPick: (cardId: string) => void;
}) {
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 80);
    return () => window.clearInterval(id);
  }, []);

  const remainMs = Math.max(0, endsAt - nowMs);
  const remainSec = (remainMs / 1000).toFixed(1);
  const pct = Math.min(100, (remainMs / (durationSeconds * 1000)) * 100);
  const urgent = remainMs <= 3000;

  const bombCount = drawnCards.filter((c) => c.type === 'EXPLODING_KITTEN').length;
  const drawnNames = drawnCards.map((c) => getCardDef(c.type).name).join(' & ');

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-black/78 backdrop-blur-md"
    >
      <div className="w-full max-w-2xl text-center mb-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/25 px-3.5 py-1 text-xs font-extrabold text-amber-200 border border-amber-300/45 mb-2 shadow">
          <Sparkles className="w-3.5 h-3.5" /> Trả Giá • Bước 1/2
        </div>

        <div className="flex items-center justify-center gap-3 mb-2">
          <h3 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.9)]">
            Chọn 1 Lá Nhét Lại Sấp Bài
          </h3>
          <span
            className={[
              'rounded-lg px-3 py-1 text-sm font-pixel border-2 border-black shadow-[2px_2px_0_#000]',
              urgent ? 'bg-red-600 text-white animate-pulse' : 'bg-amber-400 text-zinc-950',
            ].join(' ')}
          >
            ⏱ {remainSec}s
          </span>
        </div>

        <p className="text-sm sm:text-base font-semibold text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          Vừa rút được: <strong className="text-amber-300">[{drawnNames}]</strong>. Chọn 1 lá bất kỳ từ toàn bộ tay bài để lén nhét lại!
        </p>

        {bombCount >= 1 && (
          <div className="mt-2 inline-block rounded-xl bg-red-600/90 px-4 py-1.5 text-xs sm:text-sm font-extrabold text-white border-2 border-amber-300 shadow-lg animate-pulse">
            {bombCount >= 2
              ? '💣💣 Bốc liền 2 MÈO NỔ! Hãy chọn nhét lại 1 Mèo Nổ — lá còn lại sẽ tính như bom thường!'
              : '💣 Bạn vừa rút trúng MÈO NỔ! Bấm vào lá Mèo Nổ bên dưới để lén nhét lại vào sấp bài!'}
          </div>
        )}

        <div className="mx-auto mt-3 h-2 w-full max-w-md bg-white/15 border border-black/80 overflow-hidden rounded-full">
          <div
            className={[
              'h-full transition-all duration-75',
              urgent ? 'bg-red-500' : 'bg-gradient-to-r from-amber-400 to-yellow-200',
            ].join(' ')}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <StackedCardPickGrid
        cards={myHand}
        onPickCard={onPick}
        prioritizeBombs
        actionVerb="Nhét lại"
      />
    </div>
  );
}

/* 7. Combo 3 Guess Card Type Modal */
export function GuessCardModal({
  targetName,
  onPick,
  onCancel,
}: {
  targetName: string;
  onPick: (type: CardType) => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border border-amber-300/45 bg-gradient-to-b from-[#2f1506] to-[#120703] p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-display text-xl text-amber-100">Combo 3 Lá: Đoán bài!</h3>
            <p className="text-xs text-amber-100/70">
              Chọn tên lá bài bạn muốn đòi từ <strong>{targetName}</strong>.
            </p>
          </div>
          <button onClick={onCancel} className="rounded-xl p-2 hover:bg-white/10 text-amber-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ALL_GUESSABLE_CARD_TYPES.map((type) => {
            const def = getCardDef(type);
            return (
              <button
                key={type}
                onClick={() => onPick(type)}
                className="rounded-xl border p-2.5 text-left hover:scale-[1.02] transition cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${def.bgFrom}, ${def.bgTo})`,
                  borderColor: def.border,
                }}
              >
                <div className="text-xs font-extrabold text-white">{def.name}</div>
                <div className="text-[10px] text-white/75 line-clamp-1">{def.shortHint}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* 8. Discard Pick Modal (Combo 5 lá Mèo khác nhau) — Frameless Spotlight Gallery, Smart Balanced Rows, Zero Box, 20s Timer */
export function DiscardPickModal({
  cards,
  endsAt,
  durationSeconds,
  onPick,
}: {
  cards: CardInstance[];
  endsAt: number;
  durationSeconds: number;
  onPick: (cardId: string) => void;
}) {
  const [nowMs, setNowMs] = useState(Date.now());
  const [hoveredType, setHoveredType] = useState<CardType | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 80);
    return () => window.clearInterval(id);
  }, []);

  // Smart strategic grouping & sorting (Defuse -> Nope -> Counter -> Legendary -> Attack -> Utility -> Cats)
  const stacks = useMemo(() => {
    const sorted = sortHandCards(cards);
    return groupCardStacks(sorted, false);
  }, [cards]);

  // Split stacks into visually balanced symmetric rows (zero awkward orphan card at bottom!)
  const rows = useMemo(() => {
    const n = stacks.length;
    if (n <= 7) return [stacks];
    const rowCount = n <= 16 ? 2 : 3;
    const result: (typeof stacks)[] = [];
    let cursor = 0;
    for (let r = 0; r < rowCount; r++) {
      const remaining = n - cursor;
      const rowsLeft = rowCount - r;
      const take = Math.ceil(remaining / rowsLeft);
      result.push(stacks.slice(cursor, cursor + take));
      cursor += take;
    }
    return result;
  }, [stacks]);

  const cardSize: 'sm' | 'md' = stacks.length <= 7 ? 'md' : 'sm';
  const isCompact = stacks.length > 14;
  const hoveredDef = hoveredType ? getCardDef(hoveredType) : null;

  const remainMs = Math.max(0, endsAt - nowMs);
  const remainSec = (remainMs / 1000).toFixed(1);
  const pct = Math.min(100, (remainMs / (durationSeconds * 1000)) * 100);
  const urgent = remainMs <= 5000;

  // Running card index for crisp staggered cascade entrance
  let globalIdx = 0;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between py-6 px-4 sm:px-8 bg-[#080510]/84 backdrop-blur-md select-none overflow-hidden"
    >
      {/* Subtle radial golden stage spotlight behind floating cards (no box, pure atmosphere) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 54% at 50% 50%, rgba(250, 204, 21, 0.14) 0%, rgba(168, 85, 247, 0.08) 42%, transparent 74%)',
        }}
      />

      {/* TOP FRAMELESS HEADER & RAZOR-CLEAN TIMER */}
      <div className="relative z-10 w-full max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 text-[11px] font-pixel uppercase tracking-[0.16em] text-amber-300/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Combo 5 Lá Mèo Thường • Sấp Bài Bỏ ({cards.length} lá)</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
        </div>

        <div className="mt-1 flex items-center justify-center gap-3.5">
          <h3 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_#000]">
            Chọn 1 Lá Bài Để Lấy Về Tay
          </h3>
          <span
            className={[
              'font-pixel text-base sm:text-lg px-2.5 py-0.5 border-2 border-black shadow-[3px_3px_0_#000] tabular-nums',
              urgent
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-amber-400 text-zinc-950',
            ].join(' ')}
          >
            ⏱ {remainSec}s
          </span>
        </div>

        {/* Sleek hairline countdown bar (no heavy frame) */}
        <div className="mx-auto mt-2.5 h-1.5 w-full max-w-md bg-white/15 overflow-hidden">
          <div
            className={[
              'h-full transition-all duration-75',
              urgent
                ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.9)]'
                : 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-200',
            ].join(' ')}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* CENTER SMART BALANCED CARD GALLERY (ZERO BOX, ZERO SCROLL, SPOTLIGHT FOCUS) */}
      <div
        onMouseLeave={() => setHoveredType(null)}
        className="relative z-10 flex-1 w-full flex flex-col items-center justify-center gap-4 sm:gap-5 my-2"
      >
        {rows.map((row, rIdx) => {
          const mid = (row.length - 1) / 2;
          return (
            <div
              key={rIdx}
              className={[
                'flex items-center justify-center',
                isCompact ? 'gap-2.5 sm:gap-3.5' : 'gap-4 sm:gap-5',
              ].join(' ')}
            >
              {row.map((stack, cIdx) => {
                const idx = globalIdx++;
                const count = stack.cards.length;
                const topCard = stack.cards[0];
                const def = getCardDef(stack.type);
                const isHovered = hoveredType === stack.type;
                const isDimmed = hoveredType !== null && !isHovered;
                // Gentle graceful arc only for single-row showcase; flat & crisp for multi-row
                const subtleRot =
                  rows.length === 1 && !isHovered
                    ? (cIdx - mid) * 2.4
                    : 0;

                return (
                  <div
                    key={stack.type}
                    style={{ animationDelay: `${Math.min(idx * 28, 360)}ms` }}
                    className="combo5-card-enter"
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredType(stack.type)}
                      onFocus={() => setHoveredType(stack.type)}
                      onClick={() => onPick(topCard.id)}
                      style={{
                        transform: isHovered
                          ? 'translateY(-14px) scale(1.13) rotate(0deg)'
                          : `rotate(${subtleRot}deg)`,
                      }}
                      className={[
                        'relative block text-left cursor-pointer focus:outline-none transition-all duration-180 ease-out',
                        isHovered ? 'z-30' : 'z-10',
                        isDimmed ? 'opacity-55 saturate-75' : 'opacity-100',
                      ].join(' ')}
                      title={`Lấy 1 lá ${def.name} (có ${count} lá trong bài bỏ)`}
                    >
                      {/* Clean stepped pixel stack layers behind when count > 1 */}
                      {count >= 3 && (
                        <div
                          style={{
                            backgroundColor: def.bgTo,
                            borderColor: '#09090b',
                          }}
                          className="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 border-2 opacity-70"
                        />
                      )}
                      {count >= 2 && (
                        <div
                          style={{
                            backgroundColor: def.bgTo,
                            borderColor: '#09090b',
                          }}
                          className="pointer-events-none absolute inset-0 translate-x-1 translate-y-1 border-2 opacity-90"
                        />
                      )}

                      <div className="relative">
                        <PlayingCard
                          type={topCard.type}
                          size={cardSize}
                          highlighted={isHovered}
                          className={isHovered ? 'combo5-card-spotlight' : ''}
                        />

                        {/* Crisp pixel ×N quantity tag */}
                        {count > 1 && (
                          <span className="pointer-events-none absolute -top-2 -right-2 z-20 bg-amber-400 px-1.5 py-0.5 text-[11px] font-black text-zinc-950 border-2 border-black shadow-[2px_2px_0_#000] tabular-nums">
                            ×{count}
                          </span>
                        )}

                        {/* Floating action callout right under the spotlighted card */}
                        {isHovered && (
                          <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap bg-amber-400 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-zinc-950 border-2 border-black shadow-[2px_2px_0_#000]">
                            ✦ Lấy lá này
                          </span>
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* BOTTOM FRAMELESS LIVE CARD EXPLANATION STRIP (NO BOX — PURE CRISP TYPOGRAPHY) */}
      <div className="relative z-10 w-full max-w-2xl min-h-[54px] flex flex-col items-center justify-center text-center px-3">
        {hoveredDef ? (
          <>
            <div className="flex items-center justify-center gap-2">
              <span className="font-display text-lg sm:text-xl text-amber-300 drop-shadow-[0_2px_0_#000]">
                {hoveredDef.name}
              </span>
              {hoveredDef.badgeText && (
                <span
                  style={{ backgroundColor: hoveredDef.accent }}
                  className="px-1.5 py-0.5 text-[9.5px] font-black uppercase text-white border border-black shadow"
                >
                  {hoveredDef.badgeText}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm font-medium text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] mt-0.5 max-w-xl">
              {hoveredDef.description}
            </p>
          </>
        ) : (
          <p className="text-xs sm:text-sm font-semibold text-amber-100/75 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            Di chuột lên từng lá bài để soi tác dụng — bấm trực tiếp để lấy lên tay bạn.
          </p>
        )}
      </div>
    </div>
  );
}

/* 9. Discard History Modal */
export function DiscardHistoryModal({
  game,
  onClose,
}: {
  game: GameView;
  onClose: () => void;
}) {
  const reversed = [...game.discardPile].reverse();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[80vh] flex flex-col rounded-3xl border border-amber-200/25 bg-[#1b080e] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl text-amber-100">
            Sấp bài bỏ ({reversed.length} lá gần nhất)
          </h3>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-white/10 text-amber-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        {reversed.length === 0 ? (
          <div className="py-10 text-center text-sm text-amber-100/50">Chưa có lá bài nào được đánh ra.</div>
        ) : (
          <div className="flex-1 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-3 justify-items-center p-2">
            {reversed.map((card, i) => (
              <div key={card.id} className="flex flex-col items-center gap-1">
                <PlayingCard
                  type={card.type}
                  copiedType={card.copiedType}
                  size="sm"
                  showHint={false}
                />
                <span className="text-[10px] font-bold text-amber-200/80 text-center truncate w-20">
                  {i === 0 ? '★ Trên cùng' : card.playedByName ?? ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
