import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Clock,
  Hand,
  Lock,
  Send,
  Skull,
  Smile,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AVATAR_OPTIONS,
  EMOJI_REACTIONS,
  type CardInstance,
  type CardType,
  type ChatMessage,
  type PublicPlayer,
  getCardDef,
} from '@meo-no/shared';
import { CardArt } from './CardArt';
import { PixelAvatar } from './PixelAvatar';
import { PixelEmoji } from './PixelEmoji';
import { PixelHudCats } from './PixelHudCats';

export interface SelectionSummary {
  canPlay: boolean;
  label: string;
  hint: string;
}

export interface QuickCatCombos {
  pairIds: string[] | null;
  pairCatName?: string;
  trioIds: string[] | null;
  trioCatName?: string;
  fiveIds: string[] | null;
}

interface ArcadePlayerHudProps {
  me: PublicPlayer | undefined;
  myPlayerId: string;
  handCount: number;
  deckCount: number;
  turnsRemaining: number;
  isMyTurn: boolean;
  isBusy: boolean;
  isDanger: boolean;
  turnRemainingSec: number | null;
  turnProgress: number;
  isTurnUrgent: boolean;
  /** Currently hovered card from hand OR discard pile */
  hoveredCard: CardInstance | null;
  hoveredSource: 'hand' | 'discard' | null;
  /** Selected hand cards (used as fallback inspector when not actively hovering) */
  selectedCards: CardInstance[];
  selectionInfo: SelectionSummary;
  quickCatCombos: QuickCatCombos | null;
  showEmojiPicker: boolean;
  onToggleEmojiPicker: () => void;
  onSendEmoji: (emoji: string) => void;
  chatMessages: ChatMessage[];
  onSendChat: (text: string) => void;
  /** Synchronous callback ref populated by HUD so clicking any opponent inserts @Name into chat */
  chatTagRef: React.MutableRefObject<((playerName: string) => void) | null>;
  onClearSelection: () => void;
  onAttemptPlay: (overrideIds?: string[]) => void;
  onDrawCard: () => void;
}

function formatChatTime(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Safely highlights @mentions inside social chat bubbles without using innerHTML */
function renderChatWithMentions(text: string, isMine: boolean) {
  const parts = text.split(/(@[^\s@]+(?:\s+[^\s@]+)?)/g);
  return parts.map((part, i) => {
    if (part.startsWith('@') && part.length > 1) {
      return (
        <span
          key={i}
          className={
            isMine
              ? 'font-black underline decoration-zinc-900/60'
              : 'font-black text-amber-300'
          }
        >
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

/** Crisp 10x9 Cartoon Pixel Cat Paw emblem */
function PixelPawIcon({
  color = '#fbbf24',
  pad = '#fda4af',
  className = 'w-3.5 h-3.5',
}: {
  color?: string;
  pad?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 10 9"
      shapeRendering="crispEdges"
      className={`pixel-art-crisp shrink-0 ${className}`}
    >
      {/* 4 cute pixel toes */}
      <rect x="1" y="2" width="2" height="2" fill={color} />
      <rect x="3" y="0" width="2" height="2" fill={color} />
      <rect x="5" y="0" width="2" height="2" fill={color} />
      <rect x="7" y="2" width="2" height="2" fill={color} />
      {/* Main paw pad */}
      <rect x="2" y="4" width="6" height="4" fill={color} />
      <rect x="3" y="5" width="4" height="2" fill={pad} />
      <rect x="3" y="8" width="4" height="1" fill={color} />
    </svg>
  );
}

/** Crisp Cartoon Pixel Cat Ear peeking cleanly on the outer tip of the unified L-wing */
function PixelCatEar({
  fill = '#f59e0b',
  highlight = '#fde68a',
  inner = '#fda4af',
  className = '',
}: {
  fill?: string;
  highlight?: string;
  inner?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 14 10"
      shapeRendering="crispEdges"
      className={`pointer-events-none w-5 h-3.5 pixel-art-crisp ${className}`}
    >
      {/* Black pixel outline */}
      <rect x="5" y="0" width="4" height="2" fill="#09090b" />
      <rect x="3" y="2" width="8" height="2" fill="#09090b" />
      <rect x="1" y="4" width="12" height="3" fill="#09090b" />
      <rect x="0" y="7" width="14" height="3" fill="#09090b" />
      {/* Ear fur fill */}
      <rect x="5" y="2" width="4" height="2" fill={highlight} />
      <rect x="3" y="4" width="8" height="3" fill={fill} />
      <rect x="2" y="7" width="10" height="3" fill={fill} />
      {/* Cute pink inner ear */}
      <rect x="5" y="5" width="4" height="2" fill={inner} />
      <rect x="4" y="7" width="6" height="2" fill={inner} />
    </svg>
  );
}

export function ArcadePlayerHud({
  me,
  myPlayerId,
  handCount,
  deckCount,
  turnsRemaining,
  isMyTurn,
  isBusy,
  isDanger,
  turnRemainingSec,
  turnProgress,
  isTurnUrgent,
  hoveredCard,
  hoveredSource,
  selectedCards,
  selectionInfo,
  quickCatCombos,
  showEmojiPicker,
  onToggleEmojiPicker,
  onSendEmoji,
  chatMessages,
  onSendChat,
  chatTagRef,
  onClearSelection,
  onAttemptPlay,
  onDrawCard,
}: ArcadePlayerHudProps) {
  const [chatInput, setChatInput] = useState('');
  const chatInputValRef = useRef(chatInput);
  chatInputValRef.current = chatInput;
  const [chatFocused, setChatFocused] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);

  // Register synchronous @Name tagger so clicking an opponent while typing preserves caret position!
  useEffect(() => {
    chatTagRef.current = (playerName: string) => {
      const input = chatInputRef.current;
      if (!input) return;
      const cur = chatInputValRef.current;
      const isChatting = document.activeElement === input;

      if (isChatting) {
        const start = input.selectionStart ?? cur.length;
        const end = input.selectionEnd ?? cur.length;
        const before = cur.slice(0, start);
        const after = cur.slice(end);
        const lead = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
        const trail = after.length === 0 || !/^\s/.test(after) ? ' ' : '';
        const insert = `${lead}@${playerName}${trail}`;
        const nextVal = `${before}${insert}${after}`.slice(0, 140);
        const nextPos = Math.min(nextVal.length, before.length + insert.length);
        setChatInput(nextVal);
        window.requestAnimationFrame(() => {
          input.focus();
          input.setSelectionRange(nextPos, nextPos);
        });
      } else {
        const lead = cur.length > 0 && !/\s$/.test(cur) ? ' ' : '';
        const nextVal = `${cur}${lead}@${playerName} `.slice(0, 140);
        setChatInput(nextVal);
        input.focus();
        window.requestAnimationFrame(() => {
          input.focus();
          input.setSelectionRange(nextVal.length, nextVal.length);
        });
      }
    };
    return () => {
      chatTagRef.current = null;
    };
  }, [chatTagRef]);

  // Smoothly auto-scroll chat terminal when new messages arrive
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Global shortcut: Press Enter anywhere to immediately focus the table chat input
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const active = document.activeElement as HTMLElement | null;
      if (active === chatInputRef.current) return;
      if (
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      chatInputRef.current?.focus();
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const trimmed = chatInput.trim();
    if (!trimmed) {
      chatInputRef.current?.blur();
      return;
    }
    onSendChat(trimmed);
    setChatInput('');
    chatInputRef.current?.blur();
  };

  // Live inspector state + 1s linger & 400ms smooth fade-out when no longer hovering/selecting any card
  type InspectPayload =
    | { kind: 'card'; card: CardInstance; source: 'hand' | 'discard' | null }
    | { kind: 'combo'; label: string; count: number; hint: string };

  const liveInspectCard: CardInstance | null =
    hoveredCard ?? (selectedCards.length === 1 ? selectedCards[0] : null);
  const liveHasCombo = !hoveredCard && selectedCards.length >= 2;

  const [displayedInspect, setDisplayedInspect] = useState<InspectPayload | null>(null);
  const [inspectFading, setInspectFading] = useState(false);

  useEffect(() => {
    if (liveInspectCard) {
      setDisplayedInspect({
        kind: 'card',
        card: liveInspectCard,
        source: hoveredCard ? hoveredSource : 'hand',
      });
      setInspectFading(false);
      return;
    }

    if (liveHasCombo) {
      setDisplayedInspect({
        kind: 'combo',
        label: selectionInfo.label,
        count: selectedCards.length,
        hint: selectionInfo.hint,
      });
      setInspectFading(false);
      return;
    }

    // Nothing inspected anymore: hold visible for 2s, then fade out smoothly over 400ms
    const holdTid = window.setTimeout(() => {
      setInspectFading(true);
    }, 2000);
    const clearTid = window.setTimeout(() => {
      setDisplayedInspect(null);
      setInspectFading(false);
    }, 2400);

    return () => {
      window.clearTimeout(holdTid);
      window.clearTimeout(clearTid);
    };
  }, [
    liveInspectCard?.id,
    liveInspectCard?.type,
    liveInspectCard?.copiedType,
    liveInspectCard?.locked,
    hoveredCard,
    hoveredSource,
    liveHasCombo,
    selectedCards.length,
    selectionInfo.label,
    selectionInfo.hint,
  ]);

  const inspectedCard: CardInstance | null =
    displayedInspect?.kind === 'card' ? displayedInspect.card : null;
  const inspectedSource: 'hand' | 'discard' | null =
    displayedInspect?.kind === 'card' ? displayedInspect.source : null;
  const inspectedCombo = displayedInspect?.kind === 'combo' ? displayedInspect : null;
  const inspectedDef = inspectedCard ? getCardDef(inspectedCard.type) : null;
  const inspectedCopiedDef =
    inspectedCard?.copiedType && inspectedCard.type === 'COPIES'
      ? getCardDef(inspectedCard.copiedType as CardType)
      : null;

  const myAvatarBg =
    AVATAR_OPTIONS.find((a) => a.id === me?.avatarId)?.bg ?? AVATAR_OPTIONS[0].bg;

  const hasSecondaryControls = Boolean(
    selectedCards.length > 0 ||
      quickCatCombos?.pairIds ||
      quickCatCombos?.trioIds ||
      quickCatCombos?.fiveIds
  );

  return (
    <>
      {/* ================================================================================ */}
      {/* === BOTTOM-LEFT SEAMLESS PIXEL-CAT L-CONSOLE: PLAYER INFO + CARD INSPECTOR === */}
      {/* ================================================================================ */}
      <aside
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="fixed bottom-3 left-3 z-40 flex flex-col items-start gap-0 select-none"
      >
        {/* --- UPPER WING (PLAYER INFO + TIMER + EMOJI) — SEAMLESSLY FUSED TO LOWER BODY --- */}
        <section className="relative z-20 cat-hud-left-top px-3 pt-2.5 pb-2 w-[296px] xl:w-[334px] h-[84px] flex flex-col justify-between">
          {/* Decorative Pixel Cats perched directly atop the Left Console */}
          <PixelHudCats side="left" isMyTurn={isMyTurn} isDanger={isDanger} />

          {/* Cute Pixel Cat Ear peeking on the outer-right tip of the Left Wing */}
          <PixelCatEar
            fill="#f59e0b"
            highlight="#fde68a"
            inner="#fda4af"
            className="absolute -top-[12px] right-4"
          />

          {/* SEAMLESS PIXEL BRIDGE: erases bottom border/shadow over shared junction so Top & Bottom fuse into 1 L-shape */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-0 -bottom-[8px] z-30 h-[12px] w-[238px] xl:w-[266px] bg-[#251934] border-l-[3px] border-l-[#f59e0b]"
          >
            {/* Exact 3px inner-corner pixel rim turn connecting Bottom Body right rim cleanly into Top Wing bottom rim */}
            <span className="absolute right-0 bottom-0 w-[3px] h-[11px] bg-[#d97706]" />
          </div>

          {/* Player Info Row: Pixel Avatar, Name, Hand Count, Turn Status & Cartoon Emoji Button */}
          <div className="relative z-30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <span
                  className={[
                    'flex h-10 w-10 items-center justify-center rounded-[4px] border-2 p-0.5 shadow-[2px_2px_0_#09090b]',
                    me?.botTakeover
                      ? 'border-amber-300 ring-2 ring-cyan-400/70'
                      : isMyTurn && me?.alive
                        ? 'border-emerald-300 ring-2 ring-emerald-400/70'
                        : 'border-black',
                  ].join(' ')}
                  style={{ backgroundColor: myAvatarBg }}
                >
                  <PixelAvatar
                    avatarId={me?.avatarId ?? AVATAR_OPTIONS[0].id}
                    dead={me ? !me.alive : false}
                    className="w-8 h-8"
                  />
                </span>
                {me?.botTakeover && me?.alive && (
                  <span
                    title="Bot đang tự động chơi thay bạn"
                    className="absolute -bottom-1 -right-1 rounded bg-amber-400 p-0.5 text-zinc-950 border border-black shadow animate-pulse"
                  >
                    <Bot className="w-3 h-3" />
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-extrabold text-amber-50 truncate max-w-[116px] xl:max-w-[148px]">
                    {me?.name ?? 'Người chơi'}
                  </span>
                  <span className="rounded-[3px] bg-[#170f24] border border-amber-400/60 px-1.5 py-[1px] font-pixel text-[9.5px] text-amber-200 shrink-0 tabular-nums">
                    {handCount} lá
                  </span>
                </div>

                {me && !me.alive ? (
                  <span className="inline-flex items-center gap-1 rounded-[3px] bg-red-600 px-1.5 py-[1px] text-[9.5px] font-black text-white border border-black mt-0.5">
                    <Skull className="w-2.5 h-2.5" /> ĐÃ BỊ LOẠI
                  </span>
                ) : me?.botTakeover ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-cyan-300 mt-0.5">
                    <Bot className="w-3 h-3 text-amber-300" /> BOT CHƠI THAY
                  </span>
                ) : isMyTurn ? (
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black text-emerald-300 mt-0.5">
                    ★ LƯỢT CỦA BẠN
                    {turnsRemaining > 1 && (
                      <span className="rounded-[3px] bg-red-600 px-1.5 text-[9.5px] text-white border border-black animate-pulse">
                        ×{turnsRemaining} lượt
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-[10.5px] font-bold text-amber-200/65">
                    Đang chờ tới lượt...
                  </span>
                )}
              </div>
            </div>

            {/* Cartoon Pixel Emoji Button + Upward Popover */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={onToggleEmojiPicker}
                className={[
                  'cat-pixel-btn flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-black cursor-pointer',
                  showEmojiPicker
                    ? 'bg-amber-300 text-zinc-950'
                    : 'bg-pink-500 text-white',
                ].join(' ')}
                title="Gửi Emoji Pixel động"
              >
                <Smile className="w-3.5 h-3.5" />
                <span>Emoji</span>
              </button>

              {showEmojiPicker && (
                <div className="absolute bottom-full mb-3 left-0 z-50 w-72 sm:w-80 cat-pixel-popover p-3">
                  <div className="flex items-center justify-between mb-2 px-0.5">
                    <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] uppercase tracking-wider text-amber-300">
                      <PixelPawIcon color="#fbbf24" pad="#fda4af" className="w-3.5 h-3.5" />
                      EMOJI MÈO PIXEL
                    </span>
                    <button
                      type="button"
                      onClick={onToggleEmojiPicker}
                      className="text-amber-200/70 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {EMOJI_REACTIONS.map((item) => (
                      <button
                        key={item.emoji}
                        type="button"
                        onClick={() => {
                          onSendEmoji(item.emoji);
                          onToggleEmojiPicker();
                        }}
                        title={item.label}
                        className="flex flex-col items-center justify-center rounded-[4px] border-2 border-black bg-[#170f24] py-2 hover:bg-amber-400/25 hover:border-amber-300 hover:scale-110 transition cursor-pointer"
                      >
                        <PixelEmoji emoji={item.emoji} className="w-8 h-8" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Crisp Pixel Turn Gauge / Status Strip */}
          <div className="relative z-30 h-[17px] flex items-center gap-2 shrink-0">
            {isMyTurn && turnRemainingSec !== null && !isBusy ? (
              <>
                <Clock
                  className={[
                    'w-3 h-3 shrink-0',
                    isTurnUrgent ? 'text-red-400 animate-bounce' : 'text-emerald-400',
                  ].join(' ')}
                />
                <div className="flex-1 h-2.5 bg-[#170f24] border-2 border-black overflow-hidden p-[1px]">
                  <div
                    className={[
                      'h-full transition-all duration-100',
                      isTurnUrgent ? 'bg-red-500' : 'bg-emerald-400',
                    ].join(' ')}
                    style={{ width: `${turnProgress}%` }}
                  />
                </div>
                <span
                  className={[
                    'font-pixel text-[10.5px] w-7 text-right tabular-nums',
                    isTurnUrgent ? 'text-red-400 animate-pulse' : 'text-amber-200',
                  ].join(' ')}
                >
                  {turnRemainingSec}s
                </span>
              </>
            ) : (
              <div className="w-full flex items-center justify-between text-[9.5px] font-pixel uppercase tracking-wider text-amber-200/75">
                <span className="inline-flex items-center gap-1.5">
                  <PixelPawIcon
                    color={isDanger ? '#ef4444' : '#fbbf24'}
                    pad="#fda4af"
                    className={isDanger ? 'w-3 h-3 animate-bounce' : 'w-3 h-3'}
                  />
                  {isDanger
                    ? 'NGUY HIỂM: MÈO NỔ!'
                    : isMyTurn
                      ? 'ĐANG XỬ LÝ...'
                      : 'SẴN SÀNG RA BÀI'}
                </span>
                <span className="text-amber-300/80">MEOW!</span>
              </div>
            )}
          </div>
        </section>

        {/* --- LOWER BODY (FIXED-SIZE CARD INSPECTOR) — CONTINUOUS WITH UPPER WING --- */}
        <section className="relative z-10 -mt-[3px] cat-hud-left-bottom px-2.5 pt-2 pb-2.5 w-[244px] xl:w-[272px] h-[278px] flex flex-col gap-1.5">
          {/* Subtle Cute Pixel Paw Stitch Transition inside the unified panel */}
          <div className="flex items-center justify-between gap-2 px-1 h-[18px] shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <PixelPawIcon color="#fbbf24" pad="#fda4af" className="w-3 h-3" />
              <span className="font-pixel text-[10px] uppercase tracking-wider text-amber-200 truncate">
                {inspectedSource === 'discard'
                  ? 'SOI BÀI BỎ'
                  : inspectedSource === 'hand'
                    ? 'SOI LÁ BÀI'
                    : 'THÔNG TIN LÁ BÀI'}
              </span>
            </div>
          </div>

          {/* Crisp Pixel-Art Card Showcase Tile (Fixed Height — Holds 1s then fades smoothly!) */}
          <div className="cat-pixel-well flex-1 min-h-0 overflow-hidden p-2.5 flex flex-col gap-2">
            {inspectedCard && inspectedDef ? (
              <div
                className={[
                  'flex flex-col gap-2 h-full min-h-0 transition-opacity duration-[400ms] ease-out',
                  inspectFading ? 'opacity-0' : 'opacity-100',
                ].join(' ')}
              >
                <div className="flex items-center gap-2.5 shrink-0 pb-2 border-b-2 border-dashed border-amber-300/20">
                  <div
                    style={{
                      background:
                        inspectedDef.bgGradient ??
                        `linear-gradient(135deg, ${inspectedDef.bgFrom}, ${inspectedDef.bgTo})`,
                      borderColor: inspectedDef.border,
                    }}
                    className="relative shrink-0 w-14 h-[68px] rounded-[4px] border-2 shadow-[2px_3px_0_#09090b] flex items-center justify-center overflow-hidden"
                  >
                    <CardArt
                      type={inspectedCard.type}
                      className="w-11 h-11 pixel-art-crisp"
                    />
                    {inspectedCard.locked && (
                      <span className="absolute inset-0 bg-black/55 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-red-400" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="font-display text-[14px] leading-tight text-amber-200 break-words">
                      {inspectedDef.name}
                    </div>
                    <div className="flex items-center flex-wrap gap-1">
                      {inspectedDef.isExpansion ? (
                        <span className="rounded-[3px] bg-purple-600 px-1.5 py-[1px] text-[8.5px] font-black uppercase text-amber-100 border border-black">
                          Bài mở rộng
                        </span>
                      ) : (
                        <span className="rounded-[3px] bg-slate-700 px-1.5 py-[1px] text-[8.5px] font-black uppercase text-slate-200 border border-black">
                          Tiêu chuẩn
                        </span>
                      )}
                      {inspectedDef.needsTarget && (
                        <span className="rounded-[3px] bg-amber-400/20 px-1.5 py-[1px] text-[8.5px] font-extrabold text-amber-300 border border-amber-400/50">
                          Chọn mục tiêu
                        </span>
                      )}
                    </div>
                    {inspectedCopiedDef && (
                      <div className="text-[10px] font-extrabold text-teal-300 truncate">
                        ❖ Đang chép: {inspectedCopiedDef.name}
                      </div>
                    )}
                    {inspectedCard.locked && (
                      <div className="text-[10px] font-extrabold text-red-400">
                        🔒 Bị khóa — bốc bài để giải!
                      </div>
                    )}
                  </div>
                </div>

                {/* Spacious Scrollable Full Explanation */}
                <div className="flex-1 min-h-0 overflow-y-auto arcade-scroll pr-1">
                  <p className="text-[11.5px] leading-[1.48] text-amber-50/95">
                    {inspectedDef.description}
                  </p>
                </div>
              </div>
            ) : inspectedCombo ? (
              <div
                className={[
                  'flex flex-col gap-2 h-full min-h-0 transition-opacity duration-[400ms] ease-out',
                  inspectFading ? 'opacity-0' : 'opacity-100',
                ].join(' ')}
              >
                <div className="flex items-center gap-2 pb-2 border-b-2 border-dashed border-amber-300/20 shrink-0">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-amber-400/20 border-2 border-amber-300/60 shrink-0">
                    <Sparkles className="w-5 h-5 text-amber-300" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-[14px] text-amber-300 leading-tight">
                      {inspectedCombo.label}
                    </div>
                    <div className="text-[10px] font-bold text-amber-200/75">
                      Đang chọn {inspectedCombo.count} lá bài
                    </div>
                  </div>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto arcade-scroll pr-1">
                  <p className="text-[11.5px] leading-[1.48] text-amber-100/95">
                    {inspectedCombo.hint}
                  </p>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center px-3 gap-2">
                <PixelPawIcon color="#fbbf24" pad="#fda4af" className="w-7 h-7 opacity-80" />
                <div className="rounded-[3px] bg-amber-400/15 border border-amber-300/45 px-2.5 py-0.5 text-[10px] font-black tracking-wider text-amber-200">
                  SOI CÔNG DỤNG BÀI
                </div>
                <p className="text-[11px] leading-relaxed text-amber-100/60">
                  Di chuột vào bất kỳ lá bài nào trên tay hoặc lá trên cùng ở khu bài bỏ để xem hướng dẫn chi tiết.
                </p>
              </div>
            )}
          </div>
        </section>
      </aside>

      {/* ==================================================================================== */}
      {/* === BOTTOM-RIGHT SEAMLESS PIXEL-CAT L-CONSOLE: ACTION CONTROLS + GROUP CHAT === */}
      {/* ==================================================================================== */}
      <aside
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-0 select-none"
      >
        {/* --- UPPER WING (SMART ACTION CONTROLS) — SEAMLESSLY FUSED TO LOWER CHAT BODY --- */}
        <section className="relative z-20 cat-hud-right-top px-3 pt-2.5 pb-2 w-[314px] xl:w-[360px] h-[94px] flex flex-col justify-between">
          {/* Decorative Pixel Cats perched directly atop the Right Console */}
          <PixelHudCats side="right" isMyTurn={isMyTurn} isDanger={isDanger} />

          {/* Cute Pixel Cat Ear peeking on the outer-left tip of the Right Wing */}
          <PixelCatEar
            fill="#fb923c"
            highlight="#fed7aa"
            inner="#fda4af"
            className="absolute -top-[12px] left-4"
          />

          {/* SEAMLESS PIXEL BRIDGE: erases bottom border/shadow over shared junction so Top & Bottom fuse into 1 L-shape */}
          <div
            aria-hidden
            className="pointer-events-none absolute right-0 -bottom-[8px] z-30 h-[12px] w-[242px] xl:w-[270px] bg-[#251934] border-r-[3px] border-r-[#ea580c]"
          >
            {/* Exact 3px inner-corner pixel rim turn connecting Bottom Chat left rim cleanly into Top Wing bottom rim */}
            <span className="absolute left-0 bottom-0 w-[3px] h-[11px] bg-[#fb923c]" />
          </div>

          {/* Top Fixed Slot: Smart Contextual Combo Suggestions (Pair / Trio / Combo 5 / Deselect) */}
          <div className="relative z-30 h-[28px] shrink-0 flex items-center gap-1.5 overflow-x-auto arcade-scroll">
            {hasSecondaryControls ? (
              <>
                {quickCatCombos?.pairIds && (
                  <button
                    type="button"
                    onClick={() => onAttemptPlay(quickCatCombos.pairIds!)}
                    className="cat-pixel-btn bg-amber-400 px-2 py-1 text-[10.5px] font-black text-zinc-950 cursor-pointer shrink-0 whitespace-nowrap"
                    title={
                      quickCatCombos.pairCatName
                        ? `Đánh Đôi [${quickCatCombos.pairCatName}] để cướp ngẫu nhiên 1 lá`
                        : 'Đánh 2 lá Mèo giống nhau để cướp ngẫu nhiên 1 lá'
                    }
                  >
                    ⚡ Đánh Đôi (2)
                  </button>
                )}

                {quickCatCombos?.trioIds && (
                  <button
                    type="button"
                    onClick={() => onAttemptPlay(quickCatCombos.trioIds!)}
                    className="cat-pixel-btn bg-orange-500 px-2 py-1 text-[10.5px] font-black text-white cursor-pointer shrink-0 whitespace-nowrap"
                    title={
                      quickCatCombos.trioCatName
                        ? `Đánh Bộ 3 [${quickCatCombos.trioCatName}] để đoán & đòi chính xác 1 lá`
                        : 'Đánh 3 lá Mèo giống nhau để đoán tên lá muốn lấy'
                    }
                  >
                    🔥 Đánh Ba (3)
                  </button>
                )}

                {quickCatCombos?.fiveIds && (
                  <button
                    type="button"
                    onClick={() => onAttemptPlay(quickCatCombos.fiveIds!)}
                    className="cat-pixel-btn bg-fuchsia-500 px-2 py-1 text-[10.5px] font-black text-white cursor-pointer shrink-0 whitespace-nowrap"
                    title="Đánh 5 lá Mèo khác nhau để lấy 1 lá tùy chọn từ sấp bài bỏ"
                  >
                    🌟 Combo 5
                  </button>
                )}

                {selectedCards.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearSelection}
                    className="cat-pixel-btn bg-zinc-700 px-2 py-1 text-[10.5px] font-extrabold text-amber-100 cursor-pointer ml-auto shrink-0 whitespace-nowrap"
                    title="Bỏ chọn toàn bộ các lá đang chọn"
                  >
                    ✕ Bỏ chọn ({selectedCards.length})
                  </button>
                )}
              </>
            ) : (
              <div className="w-full flex items-center justify-between px-0.5">
                <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] uppercase tracking-wider text-orange-200">
                  <PixelPawIcon color="#fb923c" pad="#fda4af" className="w-3 h-3" />
                  HÀNH ĐỘNG
                </span>
                <span className="text-[10px] font-bold text-amber-100/60 truncate">
                  {isMyTurn && !isBusy
                    ? 'Chọn lá hoặc kéo vào bàn'
                    : 'Chờ tới lượt...'}
                </span>
              </div>
            )}
          </div>

          {/* Bottom Fixed Slot: Chunky Cartoon Pixel Action Buttons (PLAY + DRAW) */}
          <div className="relative z-30 h-[38px] shrink-0 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!isMyTurn || isBusy || selectedCards.length === 0}
              onClick={() => onAttemptPlay()}
              className={[
                'cat-pixel-btn h-full flex items-center justify-center gap-1.5 px-2.5 text-xs font-black uppercase tracking-wide disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer',
                selectionInfo.canPlay && isMyTurn && !isBusy
                  ? 'bg-amber-400 text-zinc-950'
                  : 'bg-zinc-700 text-zinc-200',
              ].join(' ')}
            >
              <Hand className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {selectedCards.length > 0 ? selectionInfo.label : 'Đánh bài'}
              </span>
            </button>

            <button
              type="button"
              disabled={!isMyTurn || isBusy || deckCount === 0}
              onClick={onDrawCard}
              className={[
                'cat-pixel-btn h-full flex items-center justify-center gap-1.5 px-2.5 text-xs font-black uppercase tracking-wide disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer',
                isMyTurn && !isBusy && deckCount > 0
                  ? 'bg-emerald-400 text-emerald-950'
                  : 'bg-zinc-700 text-amber-100',
              ].join(' ')}
            >
              <span>Bốc bài</span>
              {isMyTurn && turnsRemaining > 1 && (
                <span className="rounded-[3px] bg-red-600 px-1.5 py-[1px] text-[10px] font-pixel text-white border border-black animate-pulse">
                  ×{turnsRemaining}
                </span>
              )}
            </button>
          </div>
        </section>

        {/* --- LOWER BODY (FIXED-SIZE SOCIAL GROUP CHAT) — CONTINUOUS WITH UPPER WING --- */}
        <section className="relative z-10 -mt-[3px] cat-hud-right-bottom px-2.5 pt-2 pb-2.5 w-[248px] xl:w-[276px] h-[292px] flex flex-col gap-1.5">
          {/* Clean Integrated Header inside the unified panel */}
          <div className="flex items-center justify-between gap-2 px-1 h-[18px] shrink-0">
            <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] uppercase tracking-wider text-orange-200 truncate">
              <PixelPawIcon color="#fb923c" pad="#fda4af" className="w-3 h-3" />
              CHAT NHÓM
            </span>
            <span className="rounded-[3px] bg-[#170f24] border border-orange-400/50 px-1.5 py-[1px] font-pixel text-[9.5px] text-orange-200 tabular-nums shrink-0">
              {chatMessages.length}
            </span>
          </div>

          {/* Tall Recessed Social-Media Style Group Chat Well */}
          <div
            ref={chatScrollRef}
            className="cat-pixel-well flex-1 min-h-0 overflow-y-auto arcade-scroll px-2 py-2 space-y-1.5 select-text"
          >
            {chatMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-3 gap-1.5">
                <PixelPawIcon color="#fb923c" pad="#fda4af" className="w-6 h-6 opacity-80" />
                <span className="text-[11px] font-extrabold text-orange-200/90">
                  Chat nhóm bàn chơi
                </span>
                <span className="text-[10px] leading-snug text-amber-100/55">
                  Nhấn{' '}
                  <kbd className="rounded-[3px] bg-white/10 px-1 py-0.5 text-[9.5px] font-bold text-amber-200 border border-white/20">
                    Enter
                  </kbd>{' '}
                  để nhắn tin ngay!
                </span>
              </div>
            ) : (
              chatMessages.map((msg, idx) => {
                const isMine = msg.playerId === myPlayerId;
                const prev = idx > 0 ? chatMessages[idx - 1] : null;
                const isSameGroup =
                  Boolean(prev) &&
                  prev!.playerId === msg.playerId &&
                  msg.timestamp - prev!.timestamp < 120_000;
                const avBg =
                  AVATAR_OPTIONS.find((a) => a.id === msg.avatarId)?.bg ??
                  AVATAR_OPTIONS[0].bg;

                if (isMine) {
                  return (
                    <div
                      key={msg.id}
                      className={[
                        'flex justify-end',
                        isSameGroup ? 'mt-0.5' : 'mt-1.5',
                      ].join(' ')}
                    >
                      <div
                        title={`Bạn • ${formatChatTime(msg.timestamp)}`}
                        className={[
                          'max-w-[84%] rounded-2xl bg-amber-400 border border-black/40 px-2.5 py-1.5 text-[11.5px] font-semibold leading-snug text-zinc-950 break-words whitespace-pre-wrap shadow-[1px_2px_0_rgba(0,0,0,0.45)]',
                          isSameGroup ? 'rounded-tr-md' : 'rounded-br-sm',
                        ].join(' ')}
                      >
                        {renderChatWithMentions(msg.text, true)}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={[
                      'flex items-end gap-1.5',
                      isSameGroup ? 'mt-0.5' : 'mt-2',
                    ].join(' ')}
                  >
                    {isSameGroup ? (
                      <div className="w-5 shrink-0" />
                    ) : (
                      <span
                        title={msg.playerName}
                        className="flex h-5 w-5 items-center justify-center rounded-[4px] border border-black shrink-0 overflow-hidden shadow-[1px_1px_0_#000]"
                        style={{ backgroundColor: avBg }}
                      >
                        <PixelAvatar avatarId={msg.avatarId} className="w-4 h-4" />
                      </span>
                    )}

                    <div className="flex flex-col items-start min-w-0 max-w-[82%]">
                      {!isSameGroup && (
                        <span className="text-[10px] font-bold text-orange-200/90 ml-1 mb-0.5 truncate max-w-full">
                          {msg.playerName}
                        </span>
                      )}
                      <div
                        title={`${msg.playerName} • ${formatChatTime(msg.timestamp)}`}
                        className={[
                          'rounded-2xl bg-[#2f2144] border border-white/10 px-2.5 py-1.5 text-[11.5px] leading-snug text-amber-50 break-words whitespace-pre-wrap shadow-[1px_2px_0_rgba(0,0,0,0.45)]',
                          isSameGroup ? 'rounded-tl-md' : 'rounded-bl-sm',
                        ].join(' ')}
                      >
                        {renderChatWithMentions(msg.text, false)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Fixed Bottom Chat Input Bar (Enter to focus, Enter to send, Esc to blur) */}
          <form
            onSubmit={handleChatSubmit}
            onKeyDown={(e) => e.stopPropagation()}
            className="h-[32px] shrink-0 flex items-center gap-1.5"
          >
            <input
              ref={chatInputRef}
              type="text"
              value={chatInput}
              maxLength={140}
              onFocus={() => setChatFocused(true)}
              onBlur={() => setChatFocused(false)}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Escape') {
                  chatInputRef.current?.blur();
                }
              }}
              placeholder={
                chatFocused ? 'Nhập tin nhắn, Enter để gửi...' : 'Nhấn Enter để chat...'
              }
              className={[
                'flex-1 min-w-0 h-full rounded-[4px] bg-[#170f24] border-2 px-2.5 text-[11.5px] font-medium text-amber-50 placeholder:text-amber-100/40 focus:outline-none select-text transition-colors',
                chatFocused
                  ? 'border-amber-300 ring-2 ring-amber-400/35'
                  : 'border-black hover:border-orange-400/50',
              ].join(' ')}
            />
            <button
              type="submit"
              disabled={chatInput.trim().length === 0}
              className="cat-pixel-btn flex h-[32px] w-9 items-center justify-center bg-amber-400 text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
              title="Gửi tin nhắn (Enter)"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>
      </aside>
    </>
  );
}
