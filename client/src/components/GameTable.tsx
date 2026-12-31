import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Clock,
  Crosshair,
  HelpCircle,
  History,
  Lock,
  LogOut,
  Play,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Skull,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AVATAR_OPTIONS,
  type CardAnimEvent,
  type CardInstance,
  type CardType,
  type ChatMessage,
  type EmojiEvent,
  type GameView,
  type PublicPlayer,
  type TargetArrowEvent,
  canPlayerPlayCounter,
  canPlayerPlayNope,
  getCardDef,
  isCatCard,
  sortHandCards,
} from '@meo-no/shared';
import { CardBack, PlayingCard } from './PlayingCard';
import { PixelAvatar } from './PixelAvatar';
import { TargetArrow } from './TargetArrow';
import { BgmVolumeControl } from './BgmVolumeControl';
import { HeldCardOverlay, type HeldCardState } from './HeldCardOverlay';
import { ArcadePlayerHud } from './ArcadePlayerHud';
import { ArcadeDirectionTrack } from './ArcadeDirectionTrack';
import { LegendaryShowcase } from './LegendaryShowcase';
import {
  SnapReturnOverlay,
  type ReturningCardFlight,
  type SnapDustToast,
} from './SnapReturnOverlay';
import {
  FlyingCardLayer,
  type ActiveEmojiBubble,
  type ActiveExplosion,
  type ActiveFlight,
  type ActiveLandEffect,
  type ActiveSwordStrike,
} from './FlyingCardLayer';
import { playBombTick, playSfx } from '../lib/sound';
import {
  AlterFutureModal,
  BargainInsertModal,
  BargainPickModal,
  DefuseInsertModal,
  DiscardHistoryModal,
  DiscardPickModal,
  DrawRandomModal,
  FavorGiveModal,
  GuessCardModal,
  PeekModal,
} from './GameModals';

interface GameTableProps {
  game: GameView;
  animEvents: CardAnimEvent[];
  emojiEvents: EmojiEvent[];
  chatMessages: ChatMessage[];
  errorMsg: string | null;
  muted: boolean;
  bgmVolume: number;
  onToggleMute: () => void;
  onChangeBgmVolume: (next: number) => void;
  onOpenRules: () => void;
  onLeaveRoom: () => void;
  onRestartGame: () => void;
  onPlayCards: (
    cardIds: string[],
    targetId?: string,
    guessType?: CardType
  ) => void;
  onDrawCard: () => void;
  onNope: () => void;
  onCounter: () => void;
  onFavorGive: (cardId: string) => void;
  onUseDefuse: () => void;
  onDefuseInsert: (pos: number) => void;
  onAlterFutureConfirm: (orderedIds: string[]) => void;
  onDrawRandomPick: (pos: number) => void;
  onBargainPick: (cardId: string) => void;
  onBargainInsert: (pos: number) => void;
  onDiscardPick: (cardId: string) => void;
  onDismissPeek: () => void;
  onHoverTarget: (targetId: string | null, label?: string) => void;
  onSendEmoji: (emoji: string) => void;
  onSendChat: (text: string) => void;
  onSetAfk: (afk: boolean) => void;
  onLocalError: (msg: string) => void;
  onClearError: () => void;
}

interface SeatLayout {
  posClass: string;
  /** Which horizontal side to pop the face-up Bomb card during BOMB_DEFUSE (never below into the piles!) */
  bombSide: 'left' | 'right';
  /** True for seats along the top edge so mini-cards tuck horizontally to keep vertical height ultra-compact */
  isTopRow: boolean;
}

/**
 * Computes seat position & horizontal Bomb placement around the oval boardgame table (1..4 opponents)
 * so top-row seats NEVER overlap the central draw/discard piles and side bombs never clip screen edges.
 */
function getSeatLayout(index: number, totalOpponents: number): SeatLayout {
  if (totalOpponents <= 1) {
    // 2 players: opponent directly across at top-center, bomb pops cleanly to the right
    return {
      posClass: 'top-3.5 left-1/2 -translate-x-1/2',
      bombSide: 'right',
      isTopRow: true,
    };
  }
  if (totalOpponents === 2) {
    // 3 players: top-left & top-right
    return index === 0
      ? {
          posClass: 'top-3.5 left-[21%] sm:left-[24%] -translate-x-1/2',
          bombSide: 'right',
          isTopRow: true,
        }
      : {
          posClass: 'top-3.5 left-[79%] sm:left-[76%] -translate-x-1/2',
          bombSide: 'left',
          isTopRow: true,
        };
  }
  if (totalOpponents === 3) {
    // 4 players: mid-left, top-center, mid-right (positioned clearly above the taller Pinball HUD wings)
    if (index === 0) {
      return {
        posClass: 'top-[28%] left-2 sm:left-4 -translate-y-1/2',
        bombSide: 'right',
        isTopRow: false,
      };
    }
    if (index === 1) {
      return {
        posClass: 'top-3.5 left-1/2 -translate-x-1/2',
        bombSide: 'right',
        isTopRow: true,
      };
    }
    return {
      posClass: 'top-[28%] right-2 sm:right-4 -translate-y-1/2',
      bombSide: 'left',
      isTopRow: false,
    };
  }
  // 4 opponents (5 players total): mid-left, top-left, top-right, mid-right
  if (index === 0) {
    return {
      posClass: 'top-[30%] left-2 sm:left-4 -translate-y-1/2',
      bombSide: 'right',
      isTopRow: false,
    };
  }
  if (index === 1) {
    return {
      posClass: 'top-3.5 left-[23%] sm:left-[26%] -translate-x-1/2',
      bombSide: 'right',
      isTopRow: true,
    };
  }
  if (index === 2) {
    return {
      posClass: 'top-3.5 left-[77%] sm:left-[74%] -translate-x-1/2',
      bombSide: 'left',
      isTopRow: true,
    };
  }
  return {
    posClass: 'top-[30%] right-2 sm:right-4 -translate-y-1/2',
    bombSide: 'left',
    isTopRow: false,
  };
}

export function GameTable({
  game,
  animEvents,
  emojiEvents,
  chatMessages,
  errorMsg,
  muted,
  bgmVolume,
  onToggleMute,
  onChangeBgmVolume,
  onOpenRules,
  onLeaveRoom,
  onRestartGame,
  onPlayCards,
  onDrawCard,
  onNope,
  onCounter,
  onFavorGive,
  onUseDefuse,
  onDefuseInsert,
  onAlterFutureConfirm,
  onDrawRandomPick,
  onBargainPick,
  onBargainInsert,
  onDiscardPick,
  onDismissPeek,
  onHoverTarget,
  onSendEmoji,
  onSendChat,
  onSetAfk,
  onLocalError,
  onClearError,
}: GameTableProps) {
  const tableRef = useRef<HTMLDivElement | null>(null);
  const cardSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardVisualRefs = useRef<(HTMLDivElement | null)[]>([]);
  const analogHoverRef = useRef<number | null>(null);
  const cardPhysicsRef = useRef<
    Map<string, { x: number; vx: number; y: number; vy: number; rot: number; vrot: number }>
  >(new Map());
  const dragPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const chatTagRef = useRef<((playerName: string) => void) | null>(null);
  const suppressRootClickRef = useRef(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [isHoveringDiscard, setIsHoveringDiscard] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1366
  );
  const [heldDrag, setHeldDrag] = useState<HeldCardState | null>(null);
  const [returningFlights, setReturningFlights] = useState<ReturningCardFlight[]>([]);
  const [snapToasts, setSnapToasts] = useState<SnapDustToast[]>([]);
  const [dragOverCenter, setDragOverCenter] = useState(false);
  const [dragOverOppId, setDragOverOppId] = useState<string | null>(null);
  const [choosingTarget, setChoosingTarget] = useState(false);
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [pendingCombo3Target, setPendingCombo3Target] = useState<PublicPlayer | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());
  const serverClockOffsetRef = useRef(0);
  useEffect(() => {
    if (game.serverTime) {
      serverClockOffsetRef.current = game.serverTime - Date.now();
    }
  }, [game.serverTime]);
  const [quakeHeavy, setQuakeHeavy] = useState(false);
  const [isShufflingDeck, setIsShufflingDeck] = useState(false);
  const [flights, setFlights] = useState<ActiveFlight[]>([]);
  const [landEffects, setLandEffects] = useState<ActiveLandEffect[]>([]);
  const [swordStrikes, setSwordStrikes] = useState<ActiveSwordStrike[]>([]);
  const lastPlayTimeRef = useRef<number>(0);
  const [explosions, setExplosions] = useState<ActiveExplosion[]>([]);
  const [emojiBubbles, setEmojiBubbles] = useState<ActiveEmojiBubble[]>([]);
  const [newCardIds, setNewCardIds] = useState<Record<string, number>>({});
  const [alterBurst, setAlterBurst] = useState<{ id: string; subtitle: string } | null>(null);
  const [copiesBurst, setCopiesBurst] = useState<{
    id: string;
    subtitle: string;
    copiedType?: CardType;
  } | null>(null);
  const [bargainBurst, setBargainBurst] = useState<{
    id: string;
    subtitle: string;
  } | null>(null);
  const [superCatBurst, setSuperCatBurst] = useState<{
    id: string;
    subtitle: string;
    mode: 'play' | 'draw';
  } | null>(null);
  const [starterBanner, setStarterBanner] = useState<{ name: string; isMe: boolean } | null>(() => {
    if (game.status !== 'PLAYING' || !game.currentTurnPlayerId) return null;
    const starter = game.players.find((p) => p.playerId === game.currentTurnPlayerId);
    if (!starter) return null;
    return { name: starter.name, isMe: starter.playerId === game.myPlayerId };
  });
  const prevHandIdsRef = useRef<Set<string> | null>(null);
  const cardFlashTimersRef = useRef<Map<string, number>>(new Map());
  const processedAnimIdsRef = useRef<Set<string>>(new Set());
  const processedEmojiIdsRef = useRef<Set<string>>(new Set());

  const me = game.players.find((p) => p.playerId === game.myPlayerId);
  const isMyBotTakeover = Boolean(me?.botTakeover && me?.alive && game.status === 'PLAYING');
  const isMyTurn =
    game.currentTurnPlayerId === game.myPlayerId && Boolean(me?.alive) && !isMyBotTakeover;
  const isBusy = game.pendingAction !== null || game.interaction !== null;
  const isMyBombDefuse =
    !isMyBotTakeover &&
    game.interaction?.type === 'BOMB_DEFUSE' &&
    game.interaction.playerId === game.myPlayerId;
  const isHost = game.hostId === game.myPlayerId;
  const currentTurnPlayer = game.players.find((p) => p.playerId === game.currentTurnPlayerId);

  // Auto-sorted hand so identical regular cat cards are ALWAYS grouped side-by-side
  const sortedHand = useMemo(() => sortHandCards(game.myHand), [game.myHand]);

  // Keep viewportWidth reactive so the fanned hand always fits strictly between the Left & Right Arcade HUDs
  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Auto-dismiss match-start random turn announcement banner cleanly after 2.1s
  useEffect(() => {
    if (!starterBanner) return;
    const tid = window.setTimeout(() => setStarterBanner(null), 2100);
    return () => window.clearTimeout(tid);
  }, [starterBanner]);

  // Auto-detect when player steps away (tab hidden >= 15s OR idle >= 40s with no mouse/key/touch input)
  // so Bot AI smoothly takes over until the player clicks "Tiếp tục chơi"
  const onSetAfkRef = useRef(onSetAfk);
  onSetAfkRef.current = onSetAfk;
  useEffect(() => {
    if (game.status !== 'PLAYING' || !me?.alive || me.botTakeover) return;

    let lastActiveAt = Date.now();
    let hiddenSince: number | null = document.hidden ? Date.now() : null;
    let lastMoveStamp = 0;
    let triggered = false;

    const markActive = () => {
      lastActiveAt = Date.now();
    };
    const onMove = () => {
      const now = Date.now();
      if (now - lastMoveStamp > 1000) {
        lastMoveStamp = now;
        lastActiveAt = now;
      }
    };
    const onVisChange = () => {
      if (document.hidden) {
        hiddenSince = Date.now();
      } else {
        hiddenSince = null;
        lastActiveAt = Date.now();
      }
    };

    window.addEventListener('pointerdown', markActive, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('keydown', markActive);
    window.addEventListener('touchstart', markActive, { passive: true });
    document.addEventListener('visibilitychange', onVisChange);

    const checkInterval = window.setInterval(() => {
      if (triggered) return;
      const now = Date.now();
      const hiddenTooLong = hiddenSince !== null && now - hiddenSince >= 15_000;
      const idleTooLong = now - lastActiveAt >= 40_000;
      if (hiddenTooLong || idleTooLong) {
        triggered = true;
        onSetAfkRef.current(true);
      }
    }, 1500);

    return () => {
      window.clearInterval(checkInterval);
      window.removeEventListener('pointerdown', markActive);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', markActive);
      window.removeEventListener('touchstart', markActive);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [game.status, me?.alive, me?.botTakeover]);

  // Sync custom Target Crosshair cursor whenever player is picking a target or dragging over a target seat
  const isTargetCursorActive = Boolean(choosingTarget || dragOverOppId);
  useEffect(() => {
    document.body.classList.toggle('meo-cursor-target', isTargetCursorActive);
    return () => {
      document.body.classList.remove('meo-cursor-target');
    };
  }, [isTargetCursorActive]);

  // Clean up all independent card flash timers on unmount (e.g. when starting a new match)
  useEffect(() => {
    const timers = cardFlashTimersRef.current;
    return () => {
      for (const t of timers.values()) {
        window.clearTimeout(t);
      }
      timers.clear();
    };
  }, []);

  // Detect newly drawn/received card(s) with independent per-card 3x slower flashes
  // so receiving another card mid-turn NEVER interrupts earlier cards' flashes!
  useEffect(() => {
    // First mount of this match: seed starting hand without triggering mid-game new-card flashes
    if (prevHandIdsRef.current === null) {
      prevHandIdsRef.current = new Set(sortedHand.map((c) => c.id));
      return;
    }

    const prev = prevHandIdsRef.current;
    const addedList = sortedHand.filter((c) => !prev.has(c.id));
    prevHandIdsRef.current = new Set(sortedHand.map((c) => c.id));

    if (addedList.length === 0) return;

    const now = Date.now();
    setNewCardIds((cur) => {
      const next = { ...cur };
      for (const c of addedList) {
        next[c.id] = now;
      }
      return next;
    });

    for (const c of addedList) {
      const existing = cardFlashTimersRef.current.get(c.id);
      if (existing !== undefined) window.clearTimeout(existing);

      // 3 flashes * 650ms = 1950ms -> clear cleanly at 2050ms per card independently
      const tid = window.setTimeout(() => {
        cardFlashTimersRef.current.delete(c.id);
        setNewCardIds((cur) => {
          if (!(c.id in cur)) return cur;
          const next = { ...cur };
          delete next[c.id];
          return next;
        });
      }, 2050);
      cardFlashTimersRef.current.set(c.id, tid);
    }

    const alterCard = addedList.find((c) => c.type === 'ALTER_FUTURE');
    if (alterCard) {
      const burstId = `draw_${alterCard.id}`;
      setAlterBurst({
        id: burstId,
        subtitle: 'Bạn vừa bốc được lá Huyền Thoại!',
      });
      playSfx('alter_future');
      window.setTimeout(
        () => setAlterBurst((cur) => (cur?.id === burstId ? null : cur)),
        2500
      );
    }

    const bargainCard = addedList.find((c) => c.type === 'BARGAIN');
    if (bargainCard) {
      const burstId = `draw_${bargainCard.id}`;
      setBargainBurst({
        id: burstId,
        subtitle: 'Bạn vừa bốc được lá Siêu Cấp: Trả Giá!',
      });
      playSfx('bargain');
      window.setTimeout(
        () => setBargainBurst((cur) => (cur?.id === burstId ? null : cur)),
        2500
      );
    }

    const superCatCard = addedList.find((c) => c.type === 'SUPER_CAT');
    if (superCatCard) {
      const burstId = `draw_${superCatCard.id}`;
      setSuperCatBurst({
        id: burstId,
        subtitle: 'Bạn vừa bốc được lá Huyền Thoại: Vua mèo!',
        mode: 'draw',
      });
      playSfx('super_cat');
      window.setTimeout(
        () => setSuperCatBurst((cur) => (cur?.id === burstId ? null : cur)),
        2500
      );
    }
  }, [sortedHand]);

  // Rotate opponents relative to me so I always sit at bottom (6 o'clock)
  const opponents = useMemo(() => {
    const myIdx = game.players.findIndex((p) => p.playerId === game.myPlayerId);
    if (myIdx === -1) return game.players;
    const ordered: PublicPlayer[] = [];
    for (let i = 1; i < game.players.length; i++) {
      ordered.push(game.players[(myIdx + i) % game.players.length]);
    }
    return ordered;
  }, [game.players, game.myPlayerId]);

  // Smooth tick only when GameTable itself displays a live bar (Nope, Turn Timer, or Bomb Defuse)
  useEffect(() => {
    if (game.status !== 'PLAYING') return;
    const hasInlineTimer = game.interaction?.type === 'BOMB_DEFUSE';
    if (!game.pendingAction && !game.turnEndsAt && !hasInlineTimer) return;
    const interval = window.setInterval(() => setNowMs(Date.now()), 80);
    return () => window.clearInterval(interval);
  }, [game.status, game.pendingAction, game.turnEndsAt, game.interaction?.type]);

  // Rhythmic tick-tock bomb countdown sound while BOMB_DEFUSE is active
  const bombDefuseEndsAt =
    game.interaction?.type === 'BOMB_DEFUSE' ? game.interaction.endsAt : null;
  useEffect(() => {
    if (!bombDefuseEndsAt) return;
    let isTock = false;
    let cancelled = false;
    let timerId: number | null = null;

    const scheduleTick = () => {
      if (cancelled) return;
      const remain = bombDefuseEndsAt - Date.now();
      if (remain <= 0) return;
      const urgent = remain <= 2100;
      playBombTick(isTock, urgent);
      isTock = !isTock;
      timerId = window.setTimeout(scheduleTick, urgent ? 260 : 480);
    };

    timerId = window.setTimeout(scheduleTick, 180);
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [bombDefuseEndsAt]);

  // Spawn flying card & sword strike animations without ever dropping same-tick events
  useEffect(() => {
    if (animEvents.length === 0 || !tableRef.current) return;
    const root = tableRef.current;
    const deckEl = root.querySelector<HTMLElement>('[data-table-zone="deck"]');
    const discardEl = root.querySelector<HTMLElement>('[data-table-zone="discard"]');

    const centerOf = (el: HTMLElement | null, fallbackX: number, fallbackY: number) => {
      if (!el) return { x: fallbackX, y: fallbackY };
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    for (const ev of animEvents) {
      if (processedAnimIdsRef.current.has(ev.id)) continue;
      processedAnimIdsRef.current.add(ev.id);
      if (processedAnimIdsRef.current.size > 60) {
        const first = processedAnimIdsRef.current.values().next().value;
        if (first) processedAnimIdsRef.current.delete(first);
      }

      const actorEl = root.querySelector<HTMLElement>(`[data-player-anchor="${ev.playerId}"]`);

      if (ev.kind === 'PLAY') {
        const from = centerOf(actorEl, vw / 2, vh - 120);
        const to = centerOf(discardEl, vw / 2 + 80, vh / 2 - 40);
        const types = ev.cardTypes ?? [];
        const count = Math.max(1, Math.min(5, types.length || ev.count));

        const actorName =
          game.players.find((p) => p.playerId === ev.playerId)?.name ?? 'Người chơi';

        if (types.includes('COPIES')) {
          const copiedLabel = ev.copiedType ? getCardDef(ev.copiedType).name : '';
          setCopiesBurst({
            id: ev.id,
            subtitle: copiedLabel
              ? `${actorName} Copy chức năng [${copiedLabel}]!`
              : `${actorName} kích hoạt lá Copy!`,
            copiedType: ev.copiedType,
          });
          window.setTimeout(
            () => setCopiesBurst((cur) => (cur?.id === ev.id ? null : cur)),
            2500
          );
        } else if (types.includes('BARGAIN')) {
          setBargainBurst({
            id: ev.id,
            subtitle: `${actorName} kích hoạt Cán Cân Trả Giá — rút 2 trả 1!`,
          });
          window.setTimeout(
            () => setBargainBurst((cur) => (cur?.id === ev.id ? null : cur)),
            2500
          );
        } else if (types.includes('SUPER_CAT')) {
          setSuperCatBurst({
            id: ev.id,
            subtitle: 'Mọi người chơi đưa 1 lá mèo ngẫu nhiên',
            mode: 'play',
          });
          window.setTimeout(
            () => setSuperCatBurst((cur) => (cur?.id === ev.id ? null : cur)),
            3600
          );
        } else if (types.includes('ALTER_FUTURE') || ev.copiedType === 'ALTER_FUTURE') {
          setAlterBurst({
            id: ev.id,
            subtitle: `${actorName} kích hoạt phép thuật thời gian!`,
          });
          window.setTimeout(
            () => setAlterBurst((cur) => (cur?.id === ev.id ? null : cur)),
            2500
          );
        }

        // Measure time interval between consecutive played cards for Dust / Pixel Fire (<2s) / Pixel Lightning (<1s)
        const nowPlay = Date.now();
        const deltaMs = lastPlayTimeRef.current > 0 ? nowPlay - lastPlayTimeRef.current : Infinity;
        lastPlayTimeRef.current = nowPlay;
        const landTier: ActiveLandEffect['tier'] =
          deltaMs < 1000 ? 'lightning' : deltaMs < 2000 ? 'fire' : 'dust';
        const landDurationMs =
          landTier === 'fire' ? 1250 : landTier === 'lightning' ? 960 : 720;

        for (let i = 0; i < count; i++) {
          const delay = i * 65;
          const flightId = `${ev.id}_${i}`;
          const landX = to.x + (Math.random() * 14 - 7);
          const landY = to.y + (Math.random() * 14 - 7);
          window.setTimeout(() => {
            const item: ActiveFlight = {
              id: flightId,
              kind: 'PLAY',
              cardType: types[i] ?? types[0],
              copiedType: ev.copiedType,
              fromX: from.x + (i - (count - 1) / 2) * 18,
              fromY: from.y,
              toX: landX,
              toY: landY,
              fromRot: (i - (count - 1) / 2) * 8,
              toRot: Math.round(Math.random() * 20 - 10),
            };
            setFlights((prev) => [...prev, item]);
            window.setTimeout(() => {
              setFlights((prev) => prev.filter((x) => x.id !== flightId));
            }, 560);

            // Trigger touchdown Dust / Fire / Lightning right as the last card of this play lands on the table
            if (i === count - 1) {
              const fxId = `${ev.id}_land`;
              window.setTimeout(() => {
                setLandEffects((prev) => [
                  ...prev,
                  { id: fxId, x: landX, y: landY, tier: landTier },
                ]);
                window.setTimeout(() => {
                  setLandEffects((prev) => prev.filter((x) => x.id !== fxId));
                }, landDurationMs);
              }, 350);
            }
          }, delay);
        }
      } else if (ev.kind === 'DRAW') {
        const from = centerOf(deckEl, vw / 2 - 80, vh / 2 - 40);
        const to = centerOf(actorEl, vw / 2, vh - 100);
        const drawCount = Math.max(1, Math.min(4, ev.count || 1));
        for (let i = 0; i < drawCount; i++) {
          const delay = i * 95;
          const flightId = `${ev.id}_draw_${i}`;
          window.setTimeout(() => {
            const item: ActiveFlight = {
              id: flightId,
              kind: 'DRAW',
              fromX: from.x,
              fromY: from.y,
              toX: to.x + (i - (drawCount - 1) / 2) * 20,
              toY: to.y,
              fromRot: 0,
              toRot: ev.playerId === game.myPlayerId ? 0 : Math.round(Math.random() * 14 - 7),
            };
            setFlights((prev) => [...prev, item]);
            window.setTimeout(() => {
              setFlights((prev) => prev.filter((x) => x.id !== flightId));
            }, 560);
          }, delay);
        }
      } else if (ev.kind === 'INSERT_BOMB' || ev.kind === 'RETURN_CARD') {
        const from = centerOf(actorEl, vw / 2, vh - 130);
        const to = centerOf(deckEl, vw / 2 - 80, vh / 2 - 40);
        const flightId = `${ev.id}_${ev.kind.toLowerCase()}`;
        const item: ActiveFlight = {
          id: flightId,
          kind: ev.kind,
          cardType: ev.kind === 'INSERT_BOMB' ? 'EXPLODING_KITTEN' : undefined,
          fromX: from.x,
          fromY: from.y,
          toX: to.x,
          toY: to.y,
          fromRot: -8,
          toRot: 4,
        };
        setFlights((prev) => [...prev, item]);
        window.setTimeout(() => {
          setFlights((prev) => prev.filter((x) => x.id !== flightId));
        }, 600);
      } else if (ev.kind === 'TRANSFER' && ev.targetId) {
        // Card flying from giver/victim seat to receiver/thief seat (Favor, Steal, Combo 2, Combo 3)
        const targetEl = root.querySelector<HTMLElement>(
          `[data-player-anchor="${ev.targetId}"]`
        );
        const from = centerOf(actorEl, vw / 2, 100);
        const to = centerOf(targetEl, vw / 2, vh - 110);
        const flightId = `${ev.id}_transfer`;
        const item: ActiveFlight = {
          id: flightId,
          kind: 'TRANSFER',
          cardType: ev.cardTypes?.[0],
          fromX: from.x,
          fromY: from.y,
          toX: to.x,
          toY: to.y,
          fromRot: -12,
          toRot: 8,
        };
        setFlights((prev) => [...prev, item]);
        window.setTimeout(() => {
          setFlights((prev) => prev.filter((x) => x.id !== flightId));
        }, 680);
      } else if (ev.kind === 'SWORD_STRIKE' && ev.targetId) {
        const targetEl = root.querySelector<HTMLElement>(
          `[data-player-anchor="${ev.targetId}"]`
        );
        const from = centerOf(actorEl, vw / 2, vh - 110);
        const to = centerOf(targetEl, vw / 2, 95);
        const swordCount = Math.max(1, Math.min(8, ev.count || 1));

        // Perpendicular spread vector so multiple stacked swords form an impressive fan volley!
        const vx = to.x - from.x;
        const vy = to.y - from.y;
        const dist = Math.hypot(vx, vy) || 1;
        const nx = -vy / dist;
        const ny = vx / dist;

        for (let i = 0; i < swordCount; i++) {
          const delay = i * 95;
          const spreadIdx = i - (swordCount - 1) / 2;
          const perpShift = spreadIdx * (swordCount >= 5 ? 20 : 26);
          const strikeId = `${ev.id}_sword_${i}`;

          window.setTimeout(() => {
            const strike: ActiveSwordStrike = {
              id: strikeId,
              fromX: from.x + nx * perpShift,
              fromY: from.y + ny * perpShift,
              toX: to.x + nx * (perpShift * 0.45),
              toY: to.y + ny * (perpShift * 0.45),
              isCounter: Boolean(ev.isCounter),
            };
            setSwordStrikes((prev) => [...prev, strike]);
            window.setTimeout(() => {
              setSwordStrikes((prev) => prev.filter((x) => x.id !== strikeId));
            }, 680);
          }, delay);
        }
      } else if (ev.kind === 'EXPLOSION') {
        const pos = centerOf(actorEl, vw / 2, vh / 2);
        const expId = `${ev.id}_boom`;
        const victimName =
          ev.playerName ??
          game.players.find((p) => p.playerId === ev.playerId)?.name ??
          'Người chơi';
        setExplosions((prev) => [...prev, { id: expId, x: pos.x, y: pos.y, victimName }]);
        setQuakeHeavy(true);
        window.setTimeout(() => setQuakeHeavy(false), 900);
        window.setTimeout(() => {
          setExplosions((prev) => prev.filter((x) => x.id !== expId));
        }, 2300);
      } else if (ev.kind === 'SHUFFLE_DECK') {
        setIsShufflingDeck(true);
        window.setTimeout(() => setIsShufflingDeck(false), 1150);
      }
    }
  }, [animEvents, game.myPlayerId, game.players]);

  // Spawn floating Emoji reaction bubbles above the sender's seat
  useEffect(() => {
    if (emojiEvents.length === 0 || !tableRef.current) return;
    const root = tableRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    for (const ev of emojiEvents) {
      if (processedEmojiIdsRef.current.has(ev.id)) continue;
      processedEmojiIdsRef.current.add(ev.id);
      if (processedEmojiIdsRef.current.size > 60) {
        const first = processedEmojiIdsRef.current.values().next().value;
        if (first) processedEmojiIdsRef.current.delete(first);
      }

      const actorEl = root.querySelector<HTMLElement>(`[data-player-anchor="${ev.playerId}"]`);
      let x = vw / 2;
      let y = vh - 210;
      if (actorEl) {
        const r = actorEl.getBoundingClientRect();
        x = Math.max(96, Math.min(vw - 96, r.left + r.width / 2));
        y = ev.playerId === game.myPlayerId ? Math.max(120, r.top - 16) : Math.max(76, r.top + 8);
      }

      const bubbleId = ev.id;
      setEmojiBubbles((prev) => [
        ...prev,
        {
          id: bubbleId,
          x,
          y,
          emoji: ev.emoji,
          label: ev.label,
          playerName: ev.playerName,
        },
      ]);
      window.setTimeout(() => {
        setEmojiBubbles((prev) => prev.filter((b) => b.id !== bubbleId));
      }, 2400);
    }
  }, [emojiEvents, game.myPlayerId]);

  // Remove selected cards that are no longer in hand
  useEffect(() => {
    const handIds = new Set(sortedHand.map((c) => c.id));
    setSelectedIds((prev) => prev.filter((id) => handIds.has(id)));
  }, [sortedHand]);

  useEffect(() => {
    if (!isMyTurn || isBusy) {
      setChoosingTarget(false);
      setHoveredTargetId(null);
      setPendingCombo3Target(null);
      setDragOverCenter(false);
      setDragOverOppId(null);
    }
  }, [isMyTurn, isBusy]);

  const triggerInvalidFeedback = (reason: string) => {
    playSfx('error');
    onLocalError(reason);
  };

  /**
   * Validates any list of card IDs (1 card, Combo 2, Combo 3, or Combo 5 different cats).
   */
  const evaluateCards = (ids: string[]) => {
    const cards = ids
      .map((id) => sortedHand.find((c) => c.id === id))
      .filter((c): c is CardInstance => Boolean(c));

    if (cards.length === 0) {
      return {
        canPlay: false,
        needsTarget: false,
        isCombo3: false,
        isCombo5: false,
        label: 'Chọn lá bài',
        hint: '',
        reason: 'Vui lòng chọn ít nhất 1 lá bài!',
        effectiveType: null as CardType | null,
      };
    }

    if (cards.some((c) => c.locked)) {
      return {
        canPlay: false,
        needsTarget: false,
        isCombo3: false,
        isCombo5: false,
        label: 'Lá bị khóa',
        hint: 'Lá bài đang bị Lock — hãy bốc bài để giải khóa!',
        reason: 'Lá bài đang bị khóa bởi Lock — không thể đánh!',
        effectiveType: null,
      };
    }

    if (cards.length === 1) {
      const c = cards[0];
      if (c.type === 'EXPLODING_KITTEN')
        return { canPlay: false, needsTarget: false, isCombo3: false, isCombo5: false, label: 'Mèo Nổ', hint: 'Không thể tự đánh', reason: 'Không thể tự đánh Mèo Nổ!', effectiveType: null };
      if (c.type === 'DEFUSE')
        return { canPlay: false, needsTarget: false, isCombo3: false, isCombo5: false, label: 'Gỡ Bom', hint: 'Tự kích hoạt khi bốc trúng Mèo Nổ', reason: 'Gỡ Bom chỉ tự kích hoạt khi bạn bốc trúng Mèo Nổ!', effectiveType: null };
      if (c.type === 'NOPE')
        return { canPlay: false, needsTarget: false, isCombo3: false, isCombo5: false, label: 'ĐÉO!', hint: 'Chỉ dùng khi có hành động đang chờ chặn', reason: 'Chỉ dùng được ĐÉO! trong cửa sổ chặn 5 giây!', effectiveType: null };
      if (isCatCard(c.type))
        return {
          canPlay: false,
          needsTarget: false,
          isCombo3: false,
          isCombo5: false,
          label: getCardDef(c.type).name,
          hint: 'Chọn 2 hoặc 3 lá giống nhau, hoặc 5 lá Mèo khác nhau để Combo!',
          reason: 'Lá Mèo thường không thể đánh lẻ — hãy ghép Combo 2, 3 hoặc 5 lá!',
          effectiveType: null,
        };

      if (c.type === 'COPIES') {
        if (!game.copyableCardType) {
          return {
            canPlay: false,
            needsTarget: false,
            isCombo3: false,
            isCombo5: false,
            label: 'Copy',
            hint: 'Lá ngửa trên cùng không thể sao chép!',
            reason: 'Không thể Copy lá trên cùng (cấm ĐÉO!, Gỡ Bom & Mèo thường)!',
            effectiveType: null,
          };
        }
        const effDef = getCardDef(game.copyableCardType);
        return {
          canPlay: true,
          needsTarget: effDef.needsTarget,
          isCombo3: false,
          isCombo5: false,
          label: `Copy → ${effDef.shortName}`,
          hint: `Sao chép chức năng của [${effDef.name}]`,
          reason: '',
          effectiveType: game.copyableCardType,
        };
      }

      if (c.type === 'COUNTER') {
        return {
          canPlay: false,
          needsTarget: false,
          isCombo3: false,
          isCombo5: false,
          label: 'Phản Đòn',
          hint: 'Chỉ dùng trong cửa sổ phản ứng 5 giây ngay khi bạn bị Tấn Công!',
          reason: 'Lá Phản Đòn chỉ dùng để phản ứng trong 5 giây ngay khi bạn bị Tấn Công!',
          effectiveType: null,
        };
      }

      const def = getCardDef(c.type);
      return {
        canPlay: true,
        needsTarget: def.needsTarget,
        isCombo3: false,
        isCombo5: false,
        label: `Đánh: ${def.shortName}`,
        hint: def.description,
        reason: '',
        effectiveType: c.type,
      };
    }

    // Combo 5 different cat cards
    if (cards.length === 5) {
      const allCats = cards.every((c) => isCatCard(c.type));
      const distinctTypes = new Set(cards.map((c) => c.type));
      if (allCats && distinctTypes.size === 5) {
        const hasDiscardToPick = game.discardPile.some((c) => c.type !== 'EXPLODING_KITTEN');
        if (!hasDiscardToPick) {
          return {
            canPlay: false,
            needsTarget: false,
            isCombo3: false,
            isCombo5: true,
            label: 'Combo 5 Mèo',
            hint: 'Sấp bài bỏ chưa có lá nào để lấy lại!',
            reason: 'Sấp bài bỏ đang trống, chưa có lá nào để lấy bằng Combo 5 lá!',
            effectiveType: cards[0].type,
          };
        }
        return {
          canPlay: true,
          needsTarget: false,
          isCombo3: false,
          isCombo5: true,
          label: 'Combo 5: Lục bài bỏ!',
          hint: '5 lá Mèo khác nhau → Chọn 1 lá bất kỳ từ sấp bài bỏ!',
          reason: '',
          effectiveType: cards[0].type,
        };
      }
      return {
        canPlay: false,
        needsTarget: false,
        isCombo3: false,
        isCombo5: false,
        label: 'Combo 5 không hợp lệ',
        hint: 'Phải là đúng 5 lá Mèo thường KHÁC NHAU!',
        reason: 'Combo 5 lá không hợp lệ — cần 5 lá Mèo thường khác nhau!',
        effectiveType: null,
      };
    }

    // Combo 2 or Combo 3 matching cats
    const firstType = cards[0].type;
    const allSameCat = isCatCard(firstType) && cards.every((c) => c.type === firstType);
    if (allSameCat && (cards.length === 2 || cards.length === 3)) {
      return {
        canPlay: true,
        needsTarget: true,
        isCombo3: cards.length === 3,
        isCombo5: false,
        label: cards.length === 2 ? 'Combo 2: Cướp ngẫu nhiên' : 'Combo 3: Đoán & lấy lá',
        hint: `Chọn (hoặc kéo thả vào) 1 đối thủ để ${cards.length === 2 ? 'cướp 1 lá ngẫu nhiên' : 'đoán tên 1 lá bài'}!`,
        reason: '',
        effectiveType: firstType,
      };
    }

    // Partial 5-cat building hint (e.g. 2, 3, or 4 distinct cat cards selected so far)
    const allCats = cards.every((c) => isCatCard(c.type));
    const distinctTypes = new Set(cards.map((c) => c.type));
    if (allCats && distinctTypes.size === cards.length && cards.length < 5) {
      return {
        canPlay: false,
        needsTarget: false,
        isCombo3: false,
        isCombo5: false,
        label: `Đang gom ${cards.length}/5 Mèo khác nhau`,
        hint: `Chọn thêm ${5 - cards.length} lá Mèo khác loại để đủ Combo 5 lá!`,
        reason: `Combo chưa đủ (${cards.length}/5 lá Mèo khác nhau) — không hợp lệ để đánh!`,
        effectiveType: null,
      };
    }

    return {
      canPlay: false,
      needsTarget: false,
      isCombo3: false,
      isCombo5: false,
      label: 'Tổ hợp không hợp lệ',
      hint: 'Chỉ đánh được: 1 lá chức năng, 2/3 lá Mèo giống nhau, hoặc 5 lá Mèo khác nhau!',
      reason: 'Tổ hợp bài không hợp lệ! Hãy chọn 2/3 lá Mèo giống nhau hoặc 5 lá Mèo khác nhau.',
      effectiveType: null,
    };
  };

  const selectionInfo = useMemo(
    () => evaluateCards(selectedIds),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedIds, sortedHand, game.copyableCardType, game.lastAttackerId, game.lastAttackerName, game.myPlayerId, game.turnsRemaining, game.discardPile]
  );

  // Smart automatic Pair / Trio / 5-Cat combo suggestions throughout my turn
  // (prioritizes currently clicked cat type, or automatically surfaces best ready combos in hand!)
  const quickCatCombos = useMemo(() => {
    if (!isMyTurn || isBusy) return null;

    const unlockedCats = sortedHand.filter((c) => !c.locked && isCatCard(c.type));
    if (unlockedCats.length < 2) return null;

    const byType = new Map<CardType, CardInstance[]>();
    for (const c of unlockedCats) {
      const list = byType.get(c.type) ?? [];
      list.push(c);
      byType.set(c.type, list);
    }

    // If user clicked a specific unlocked regular cat, prioritize combos for that cat
    const focusedCard =
      selectedIds.length >= 1
        ? sortedHand.find((c) => c.id === selectedIds[0] && !c.locked && isCatCard(c.type))
        : undefined;

    let pairIds: string[] | null = null;
    let pairCatName: string | undefined;
    let trioIds: string[] | null = null;
    let trioCatName: string | undefined;

    if (focusedCard) {
      const group = byType.get(focusedCard.type) ?? [];
      const ordered = [focusedCard, ...group.filter((c) => c.id !== focusedCard.id)];
      if (ordered.length >= 2) {
        pairIds = ordered.slice(0, 2).map((c) => c.id);
        pairCatName = getCardDef(focusedCard.type).name;
      }
      if (ordered.length >= 3) {
        trioIds = ordered.slice(0, 3).map((c) => c.id);
        trioCatName = getCardDef(focusedCard.type).name;
      }
    }

    // Otherwise auto-detect the smartest available Pair & Trio across entire hand
    if (!pairIds) {
      // Prefer a pure pair (count === 2) first so we don't accidentally split a trio unless needed
      let purePair: [CardType, CardInstance[]] | null = null;
      let anyPair: [CardType, CardInstance[]] | null = null;
      for (const entry of byType.entries()) {
        if (entry[1].length === 2 && !purePair) purePair = entry;
        if (entry[1].length >= 2 && !anyPair) anyPair = entry;
      }
      const chosen = purePair ?? anyPair;
      if (chosen) {
        pairIds = chosen[1].slice(0, 2).map((c) => c.id);
        pairCatName = getCardDef(chosen[0]).name;
      }
    }

    if (!trioIds) {
      for (const [type, list] of byType.entries()) {
        if (list.length >= 3) {
          trioIds = list.slice(0, 3).map((c) => c.id);
          trioCatName = getCardDef(type).name;
          break;
        }
      }
    }

    // Check if player holds 5 distinct unlocked Cat types + eligible card in discard pile
    const hasEligibleDiscard = game.discardPile.some((c) => c.type !== 'EXPLODING_KITTEN');
    const fiveIds =
      byType.size === 5 && hasEligibleDiscard
        ? Array.from(byType.values()).map((list) => list[0].id)
        : null;

    if (!pairIds && !trioIds && !fiveIds) return null;
    return {
      pairIds,
      pairCatName,
      trioIds,
      trioCatName,
      fiveIds,
    };
  }, [isMyTurn, isBusy, selectedIds, sortedHand, game.discardPile]);

  const handleToggleCard = (card: CardInstance) => {
    // During my 5s BOMB_DEFUSE window, clicking my unlocked DEFUSE card immediately plays it!
    if (isMyBombDefuse) {
      if (card.type === 'DEFUSE' && !card.locked) {
        onUseDefuse();
      } else {
        triggerInvalidFeedback('Bạn đang bốc phải Mèo Nổ — hãy đánh lá Gỡ Bom ngay!');
      }
      return;
    }
    // During a 5s reaction window, allow clicking COUNTER or NOPE right in hand to react instantly!
    if (game.pendingAction && me?.alive && !card.locked) {
      if (card.type === 'COUNTER' && canPlayerPlayCounter(game.pendingAction, game.myPlayerId)) {
        onCounter();
        return;
      }
      if (card.type === 'NOPE' && canPlayerPlayNope(game.pendingAction, game.myPlayerId)) {
        onNope();
        return;
      }
    }
    if (card.locked) {
      triggerInvalidFeedback('Lá bài này đang bị khóa bởi Lock — hãy bốc bài để giải khóa!');
      return;
    }
    onClearError();
    setChoosingTarget(false);
    setHoveredTargetId(null);

    setSelectedIds((prev) => {
      // Clicking an already-selected card deselects it
      if (prev.includes(card.id)) {
        return prev.filter((id) => id !== card.id);
      }

      // Functional (non-cat) cards can ONLY be selected 1 at a time; selecting another replaces previous
      if (!isCatCard(card.type) || prev.length === 0) {
        return [card.id];
      }

      const existingCards = prev
        .map((id) => sortedHand.find((c) => c.id === id))
        .filter((c): c is CardInstance => Boolean(c));

      // If previous selection was a functional card, replace it with this regular cat card
      if (!existingCards.every((c) => isCatCard(c.type))) {
        return [card.id];
      }

      const allSameCat = existingCards.every((c) => c.type === existingCards[0].type);

      // Pair of 2 identical regular cats: ONLY allow adding a 3rd identical cat (cannot add a different cat type!)
      if (existingCards.length === 2 && allSameCat) {
        return card.type === existingCards[0].type ? [...prev, card.id] : prev;
      }

      // Complete Trio of 3 identical regular cats: already a full 3-of-a-kind, do not add a 4th card
      if (existingCards.length === 3 && allSameCat) {
        return prev;
      }

      // 1 regular cat -> can pair with identical cat OR start building 5 distinct cats
      if (existingCards.length === 1) {
        return [...prev, card.id];
      }

      // Building 5 distinct regular cats (2..4 distinct cats selected so far)
      const distinctTypes = new Set(existingCards.map((c) => c.type));
      if (
        distinctTypes.size === existingCards.length &&
        existingCards.length < 5 &&
        !distinctTypes.has(card.type)
      ) {
        return [...prev, card.id];
      }

      return [card.id];
    });
  };

  const isValidTargetFor = (p: PublicPlayer, evalRes: ReturnType<typeof evaluateCards>, cardCount: number): boolean => {
    if (!p.alive || p.playerId === game.myPlayerId) return false;
    if (cardCount === 2 || cardCount === 3 || evalRes.effectiveType === 'STEAL') return p.cardCount > 0;
    if (evalRes.effectiveType === 'FAVOR' || evalRes.effectiveType === 'ANNOY_1' || evalRes.effectiveType === 'ANNOY_2') {
      return p.cardCount - p.lockedCount > 0;
    }
    return true;
  };

  /**
   * Attempts to play cards (either from HUD button or from Drag & Drop onto discard/opponent).
   * Invalid attempts play the 8-bit error buzzer sound & show feedback!
   */
  const attemptPlay = (overrideIds?: string[], directTarget?: PublicPlayer) => {
    // Allow dragging unlocked DEFUSE onto table during BOMB_DEFUSE!
    if (isMyBombDefuse) {
      const idsToCheck = overrideIds ?? selectedIds;
      const pickedCard = idsToCheck.length === 1 ? sortedHand.find((c) => c.id === idsToCheck[0]) : null;
      if (pickedCard?.type === 'DEFUSE' && !pickedCard.locked) {
        onUseDefuse();
        setSelectedIds([]);
      } else {
        triggerInvalidFeedback('Đang có Mèo Nổ — hãy đánh lá Gỡ Bom!');
      }
      return;
    }
    if (!isMyTurn) {
      triggerInvalidFeedback('Chưa tới lượt của bạn!');
      return;
    }
    if (isBusy) {
      triggerInvalidFeedback('Đang chờ xử lý hiệu ứng hiện tại!');
      return;
    }

    const idsToPlay = overrideIds ?? selectedIds;
    const evalRes = evaluateCards(idsToPlay);

    if (!evalRes.canPlay) {
      triggerInvalidFeedback(evalRes.reason || 'Lá bài / tổ hợp bài không hợp lệ!');
      return;
    }

    if (evalRes.needsTarget) {
      if (directTarget) {
        if (!isValidTargetFor(directTarget, evalRes, idsToPlay.length)) {
          triggerInvalidFeedback(`${directTarget.name} không phải mục tiêu hợp lệ!`);
          return;
        }
        if (evalRes.isCombo3) {
          setSelectedIds(idsToPlay);
          setPendingCombo3Target(directTarget);
          setChoosingTarget(false);
          return;
        }
        onPlayCards(idsToPlay, directTarget.playerId);
        setSelectedIds([]);
        setChoosingTarget(false);
        return;
      }
      setSelectedIds(idsToPlay);
      setChoosingTarget(true);
      return;
    }

    onPlayCards(idsToPlay);
    setSelectedIds([]);
    setChoosingTarget(false);
  };

  const handleSelectTarget = (target: PublicPlayer) => {
    if (!choosingTarget || !isValidTargetFor(target, selectionInfo, selectedIds.length)) {
      triggerInvalidFeedback('Mục tiêu không hợp lệ!');
      return;
    }
    if (selectionInfo.isCombo3) {
      setPendingCombo3Target(target);
      setChoosingTarget(false);
      return;
    }
    onPlayCards(selectedIds, target.playerId);
    setSelectedIds([]);
    setChoosingTarget(false);
    setHoveredTargetId(null);
    onHoverTarget(null);
  };

  // Drag payload helper: grabbing any card inside multi-selection drags the entire combo!
  const getDraggedIds = (draggedId: string): string[] => {
    if (selectedIds.includes(draggedId) && selectedIds.length >= 2) {
      return selectedIds;
    }
    return [draggedId];
  };

  // Refs to always access latest handlers & turn flags inside global window pointer listeners
  const latestAttemptPlayRef = useRef(attemptPlay);
  latestAttemptPlayRef.current = attemptPlay;
  const latestToggleCardRef = useRef(handleToggleCard);
  latestToggleCardRef.current = handleToggleCard;
  const latestOpponentsRef = useRef(opponents);
  latestOpponentsRef.current = opponents;
  const latestTurnStateRef = useRef({ isMyTurn, isBusy, isMyBombDefuse });
  latestTurnStateRef.current = { isMyTurn, isBusy, isMyBombDefuse };

  /**
   * Custom Pointer-Event Physics Drag Handler:
   * - Short click (<7px & <160ms) toggles selection / reacts immediately.
   * - Holding (>=160ms) or moving (>=7px) lifts the card(s) with 60fps rubber-band + 3D drag physics!
   * - Works even when NOT my turn: card(s) elastically rubber-band snap back to hand, stay selected,
   *   and spawn the red "Chưa tới lượt" box that pixel-disintegrates (Endgame style) at the drop point!
   */
  const handleCardPointerDown = (e: React.PointerEvent, card: CardInstance) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();

    // Allow grabbing & dragging ANY unlocked card while alive — even when it is NOT your turn!
    const canGrab = Boolean(me?.alive) && !card.locked;

    const startX = e.clientX;
    const startY = e.clientY;
    dragPointerRef.current = { x: startX, y: startY };

    const ids = getDraggedIds(card.id);
    const draggedCards = ids
      .map((id) => sortedHand.find((c) => c.id === id))
      .filter((c): c is CardInstance => Boolean(c));
    // Ensure the grabbed card is always first in visual stack
    draggedCards.sort((a, b) => (a.id === card.id ? -1 : b.id === card.id ? 1 : 0));

    let startedDrag = false;
    let finished = false;
    let holdTimer: number | null = null;
    let dragCardHomeX = startX;
    let dragCardHomeY = startY;
    let dragTetherReleaseY = Math.max(120, startY - 120);

    const hitTestPoint = (x: number, y: number): { opp: PublicPlayer | null; inCenter: boolean } => {
      const root = tableRef.current;
      if (!root) return { opp: null, inCenter: false };

      // 1. Check living opponent seats with GENEROUS expanded target hit-zone (±36px X, ±30px Y)
      let bestOpp: PublicPlayer | null = null;
      let bestDist = Infinity;
      for (const opp of latestOpponentsRef.current) {
        if (!opp.alive) continue;
        const el = root.querySelector<HTMLElement>(`[data-player-anchor="${opp.playerId}"]`);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (x >= r.left - 36 && x <= r.right + 36 && y >= r.top - 30 && y <= r.bottom + 30) {
          const cx = (r.left + r.right) / 2;
          const cy = (r.top + r.bottom) / 2;
          const d = Math.hypot(x - cx, y - cy);
          if (d < bestDist) {
            bestDist = d;
            bestOpp = opp;
          }
        }
      }
      if (bestOpp) {
        return { opp: bestOpp, inCenter: false };
      }

      // 2. Check generous oval felt play mat
      const matEl = root.querySelector<HTMLElement>('[data-table-zone="play-mat"]');
      if (matEl) {
        const r = matEl.getBoundingClientRect();
        if (x >= r.left - 18 && x <= r.right + 18 && y >= r.top - 18 && y <= r.bottom + 18) {
          return { opp: null, inCenter: true };
        }
      }
      return { opp: null, inCenter: false };
    };

    const beginDrag = () => {
      if (startedDrag || finished || !canGrab) return;
      startedDrag = true;
      analogHoverRef.current = null;
      setHoveredCardId(null);

      // Compute card's exact visual center so rubber-band stretch starts cleanly from the hand card
      const cardIdx = sortedHand.findIndex((c) => c.id === card.id);
      const visualEl = cardIdx >= 0 ? cardVisualRefs.current[cardIdx] : null;
      const vRect = visualEl?.getBoundingClientRect();
      const cardCenterX = vRect ? vRect.left + vRect.width / 2 : startX;
      const cardCenterY = vRect ? vRect.top + vRect.height / 2 : startY;
      dragCardHomeX = cardCenterX;
      dragCardHomeY = cardCenterY;

      // Measure bottom rim of tabletop play-mat -> tether snaps free once pointer crosses onto table!
      const matEl = tableRef.current?.querySelector<HTMLElement>('[data-table-zone="play-mat"]');
      const matRect = matEl?.getBoundingClientRect();
      const tetherReleaseY = matRect ? matRect.bottom + 12 : Math.max(120, cardCenterY - 120);
      dragTetherReleaseY = tetherReleaseY;

      const { isMyTurn: myTurnNow, isBusy: busyNow, isMyBombDefuse: defuseNow } =
        latestTurnStateRef.current;
      const canPlayNow =
        (myTurnNow && !busyNow) || (defuseNow && ids.length === 1 && card.type === 'DEFUSE' && !card.locked);

      const hit = hitTestPoint(dragPointerRef.current.x, dragPointerRef.current.y);
      setDragOverOppId(canPlayNow ? (hit.opp?.playerId ?? null) : null);
      setDragOverCenter(canPlayNow ? hit.inCenter : false);
      setHeldDrag({
        cards: draggedCards,
        ids,
        startX: cardCenterX,
        startY: cardCenterY,
        isOverValidZone: canPlayNow && Boolean(hit.opp || hit.inCenter),
        tetherReleaseY,
      });
    };

    if (canGrab) {
      // Holding mouse/finger down on a card for 160ms lifts it with a playful grab wobble!
      holdTimer = window.setTimeout(beginDrag, 160);
    }

    const onPointerMove = (ev: PointerEvent) => {
      if (finished) return;
      dragPointerRef.current = { x: ev.clientX, y: ev.clientY };

      if (!startedDrag) {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (dist >= 7 && canGrab) {
          if (holdTimer !== null) {
            window.clearTimeout(holdTimer);
            holdTimer = null;
          }
          beginDrag();
        }
        return;
      }

      const { isMyTurn: myTurnNow, isBusy: busyNow, isMyBombDefuse: defuseNow } =
        latestTurnStateRef.current;
      const canPlayNow =
        (myTurnNow && !busyNow) || (defuseNow && ids.length === 1 && card.type === 'DEFUSE' && !card.locked);

      const hit = hitTestPoint(ev.clientX, ev.clientY);
      setDragOverOppId(canPlayNow ? (hit.opp?.playerId ?? null) : null);
      setDragOverCenter(canPlayNow ? hit.inCenter : false);
      const overValid = canPlayNow && Boolean(hit.opp || hit.inCenter);
      setHeldDrag((prev) =>
        prev && prev.isOverValidZone !== overValid ? { ...prev, isOverValidZone: overValid } : prev
      );
    };

    const cleanup = () => {
      finished = true;
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (finished) return;
      cleanup();

      // Suppress the synthetic root click that fires immediately after pointerup
      suppressRootClickRef.current = true;
      window.setTimeout(() => {
        suppressRootClickRef.current = false;
      }, 80);

      if (!startedDrag) {
        latestToggleCardRef.current(card);
        return;
      }

      const hit = hitTestPoint(ev.clientX, ev.clientY);
      setHeldDrag(null);
      setDragOverCenter(false);
      setDragOverOppId(null);

      const { isMyTurn: myTurnNow, isBusy: busyNow, isMyBombDefuse: defuseNow } =
        latestTurnStateRef.current;
      const canPlayNow =
        (myTurnNow && !busyNow) || (defuseNow && ids.length === 1 && card.type === 'DEFUSE' && !card.locked);

      if (!canPlayNow) {
        // Out-of-turn (or busy) drag: KEEP card(s) selected & rubber-band fly back to hand!
        setSelectedIds(ids);

        const cardIdx = sortedHand.findIndex((c) => c.id === card.id);
        const slotEl = cardIdx >= 0 ? cardSlotRefs.current[cardIdx] : null;
        const sRect = slotEl?.getBoundingClientRect();
        const homeX = sRect ? sRect.left + sRect.width / 2 : dragCardHomeX;
        const homeY = sRect ? sRect.top + sRect.height / 2 - 45 : dragCardHomeY;

        const retId = `ret_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        setReturningFlights((prev) => [
          ...prev,
          {
            id: retId,
            cards: draggedCards,
            ids,
            fromX: ev.clientX,
            fromY: ev.clientY,
            toX: homeX,
            toY: homeY,
          },
        ]);
        window.setTimeout(() => {
          setReturningFlights((prev) => prev.filter((f) => f.id !== retId));
        }, 395);

        // If dropped outside the hand area, spawn red "Chưa tới lượt" Endgame pixel-disintegration box at drop point!
        const draggedOutsideHand =
          hit.inCenter ||
          Boolean(hit.opp) ||
          ev.clientY <= dragTetherReleaseY + 48 ||
          Math.hypot(ev.clientX - startX, ev.clientY - startY) >= 54;

        if (draggedOutsideHand) {
          playSfx('error');
          const toastId = `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          setSnapToasts((prev) => [
            ...prev.slice(-3),
            {
              id: toastId,
              x: ev.clientX,
              y: ev.clientY,
              text: !myTurnNow ? 'Chưa tới lượt' : 'Đang chờ xử lý',
            },
          ]);
          window.setTimeout(() => {
            setSnapToasts((prev) => prev.filter((t) => t.id !== toastId));
          }, 1560);
        }
        return;
      }

      if (hit.opp) {
        latestAttemptPlayRef.current(ids, hit.opp);
      } else if (hit.inCenter) {
        latestAttemptPlayRef.current(ids);
      }
    };

    const onPointerCancel = () => {
      if (finished) return;
      cleanup();
      setHeldDrag(null);
      setDragOverCenter(false);
      setDragOverOppId(null);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
  };

  // Live arrow preview (while choosing target or dragging directly over an opponent)
  const displayedArrow: TargetArrowEvent | null = useMemo(() => {
    const activeHover = dragOverOppId || (choosingTarget ? hoveredTargetId : null);
    if (activeHover) {
      return {
        id: 'preview',
        fromId: game.myPlayerId,
        toId: activeHover,
        label: selectionInfo.label,
        color: '#facc15',
        createdAt: Date.now(),
      };
    }
    return game.activeArrow;
  }, [dragOverOppId, choosingTarget, hoveredTargetId, game.myPlayerId, selectionInfo.label, game.activeArrow]);

  // Turn timer calculations
  const turnRemainingMs = game.turnEndsAt ? Math.max(0, game.turnEndsAt - nowMs) : null;
  const turnRemainingSec = turnRemainingMs !== null ? Math.ceil(turnRemainingMs / 1000) : null;
  const turnProgress =
    turnRemainingMs !== null && game.turnDurationSeconds > 0
      ? Math.min(100, (turnRemainingMs / (game.turnDurationSeconds * 1000)) * 100)
      : 0;
  const isTurnUrgent = turnRemainingSec !== null && turnRemainingSec <= 5;

  // Nope & Counter 5-second reaction calculations (delayed until ~300ms before Legendary showcase ends!)
  const estimatedServerNow = nowMs + serverClockOffsetRef.current;
  const isReactionWindowOpen = Boolean(
    game.pendingAction && estimatedServerNow >= (game.pendingAction.startsAt ?? 0)
  );
  const myUnlockedNopeCount = sortedHand.filter((c) => c.type === 'NOPE' && !c.locked).length;
  const myUnlockedCounterCount = sortedHand.filter((c) => c.type === 'COUNTER' && !c.locked).length;
  const canINope = Boolean(
    isReactionWindowOpen &&
      game.pendingAction &&
      me?.alive &&
      myUnlockedNopeCount > 0 &&
      canPlayerPlayNope(game.pendingAction, game.myPlayerId)
  );
  const canICounter = Boolean(
    isReactionWindowOpen &&
      game.pendingAction &&
      me?.alive &&
      myUnlockedCounterCount > 0 &&
      canPlayerPlayCounter(game.pendingAction, game.myPlayerId)
  );
  const nopeTotalMs = game.settings.nopeWindowSeconds * 1000;
  const nopeRemainingMs = game.pendingAction
    ? Math.min(nopeTotalMs, Math.max(0, game.pendingAction.endsAt - estimatedServerNow))
    : 0;
  const nopeProgress = game.pendingAction
    ? Math.min(100, (nopeRemainingMs / nopeTotalMs) * 100)
    : 0;

  // Messy-yet-neat visible discard stack
  const visibleDiscards = game.discardPile.slice(-10);

  // Dynamic fan overlap & corridor scale mathematically bounded so even 20+ cards NEVER encroach on Left/Right HUDs
  const handCount = sortedHand.length;
  const sideHudReserve = viewportWidth >= 1280 ? 304 : 276;
  const availCenterWidth = Math.max(210, viewportWidth - sideHudReserve * 2 - 44);
  const cardWidthPx = 126;
  const maxStep =
    handCount <= 1
      ? 92
      : Math.floor((availCenterWidth - cardWidthPx) / (handCount - 1));
  const stepPx = Math.max(12, Math.min(92, maxStep));
  const overlapPx = Math.max(-114, Math.min(-34, stepPx - cardWidthPx));
  const naturalHandWidth = cardWidthPx + Math.max(0, handCount - 1) * stepPx;
  const handScale =
    naturalHandWidth > availCenterWidth
      ? Math.max(0.72, availCenterWidth / naturalHandWidth)
      : 1;
  // Remaining horizontal margin on each side before touching the Left/Right Pinball HUDs
  const sideHeadroomPx = Math.max(0, (availCenterWidth - naturalHandWidth * handScale) / 2);

  // Refs synced each render so the 60/120fps hand spring-velocity loop reads fresh values without restarting
  const handStateRef = useRef({
    cards: sortedHand,
    selectedIds,
    overlapPx,
    sideHeadroomPx,
    heldIds: heldDrag?.ids ?? ([] as string[]),
  });
  handStateRef.current = {
    cards: sortedHand,
    selectedIds,
    overlapPx,
    sideHeadroomPx,
    heldIds: heldDrag?.ids ?? [],
  };

  /**
   * 60/120fps Spring-Velocity Analog Wave Hand Physics:
   * - Hovered card rises ~12% (-21px); left & right neighbors rise smoothly like an analog wave
   *   tapering with distance.
   * - Cards to the right of the analog cursor push progressively rightward to expose the hovered card.
   * - Selected cards stay lifted at full hover height (-21px), while all other cards continue riding the wave.
   * - Every card moves with true spring velocity (momentum + subtle velocity-coupled tilt).
   */
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(1.8, Math.max(0.35, (now - lastTime) / 16.667));
      lastTime = now;

      const {
        cards,
        selectedIds: selIds,
        overlapPx: ovPx,
        sideHeadroomPx: headroom,
        heldIds,
      } = handStateRef.current;
      const count = cards.length;
      if (count > 0) {
        const analogH = heldIds.length > 0 ? null : analogHoverRef.current;
        const selectedSet = new Set(selIds);
        const physicsMap = cardPhysicsRef.current;

        // Clean stale card entries from previous turns
        if (physicsMap.size > count + 12) {
          const validIds = new Set(cards.map((c) => c.id));
          for (const key of physicsMap.keys()) {
            if (!validIds.has(key)) physicsMap.delete(key);
          }
        }

        const mid = (count - 1) / 2;
        const maxAngle = Math.min(14, Math.max(0, (count - 1) * 1.6));
        // Adaptive reveal gap: keeps hovered card 100% exposed (z-index 45) while capping outer push
        // when the hand is wide so outer cards NEVER spill into the Left or Right Pinball HUDs!
        const rawRevealGap = Math.min(92, Math.max(22, -ovPx + 6));
        const maxSafeOuterPush = Math.max(20, Math.min(rawRevealGap, headroom + 22));
        const isDenseHand = count >= 9;

        // Strictly monotonic critically-damped exponential tracking (ZERO overshoot / ZERO bounce on hover!)
        const alphaPos = 1 - Math.pow(0.72, dt);
        const alphaRot = 1 - Math.pow(0.76, dt);

        for (let i = 0; i < count; i++) {
          const card = cards[i];
          const el = cardVisualRefs.current[i];
          if (!el) continue;

          const t = count > 1 ? (i - mid) / mid : 0;
          const baseRot = t * maxAngle;
          const baseY = t * t * Math.min(18, count * 1.5);

          // 1. Continuous analog wave lift:
          //    - Hovered crest (d=0): -45px (25% of 178px card height)
          //    - Immediate neighbors (|d|=1): -12.5px (7% of card height above resting position)
          //    - Further cards (|d|>=2): smoothly fades to 0
          let waveLift = 0;
          let pushX = 0;
          let straighten = 0;

          if (analogH !== null) {
            const d = i - analogH;
            const gauss = Math.exp(-(d * d) / 0.78);
            waveLift = -45 * gauss;
            straighten = 0.55 * Math.exp(-(d * d) / 0.5);

            if (d > 0.05) {
              // Smooth sigmoid push-right, damped near the right boundary on dense hands to respect HUD corridor
              const s = Math.min(1, Math.max(0, (d - 0.05) / 0.8));
              const smooth = s * s * (3 - 2 * s);
              const packDecay = Math.pow(isDenseHand ? 0.68 : 0.82, Math.max(0, d - 1));
              // Taper outer rightmost cards so the right edge never pokes into the Chat HUD
              const rightFraction = count > 1 ? i / (count - 1) : 0;
              const edgeFactor = isDenseHand ? 1 - 0.55 * Math.pow(rightFraction, 2) : 1;
              pushX = Math.min(maxSafeOuterPush, rawRevealGap * edgeFactor) * smooth * packDecay;
            } else if (d < -0.15) {
              const leftFraction = count > 1 ? 1 - i / (count - 1) : 0;
              const leftClamp = isDenseHand ? 1 - 0.55 * Math.pow(leftFraction, 2) : 1;
              pushX = -Math.min(12, headroom * 0.4 + 4) * leftClamp * Math.exp(-((d + 1) * (d + 1)) / 2.0);
            }
          }

          // 2. Selected cards stay locked at full 25% lifted height (-45px) together
          const isSelected = selectedSet.has(card.id);
          const liftY = isSelected ? Math.min(-45, waveLift - 2) : waveLift;
          const targetY = baseY + liftY;
          const targetX = pushX;

          let st = physicsMap.get(card.id);
          if (!st) {
            st = { x: targetX, vx: 0, y: targetY, vy: 0, rot: baseRot, vrot: 0 };
            physicsMap.set(card.id, st);
          }

          // Smooth velocity tracking with ZERO overshoot / ZERO bounce even on rapid mouse sweeps
          const nextX = st.x + (targetX - st.x) * alphaPos;
          const nextY = st.y + (targetY - st.y) * alphaPos;
          st.vx = (nextX - st.x) / dt;
          st.vy = (nextY - st.y) / dt;
          st.x = nextX;
          st.y = nextY;

          const velTilt = Math.max(-2.6, Math.min(2.6, st.vx * 0.16));
          const targetRot = baseRot * (1 - straighten) + velTilt;
          st.rot = st.rot + (targetRot - st.rot) * alphaRot;

          el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) rotate(${st.rot.toFixed(2)}deg)`;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  /**
   * Pixel-Accurate Visual Hit-Test + Continuous Analog Wave Hover Mapping:
   * - Tests directly against the ACTUAL rendered card bounding boxes (`cardVisualRefs`) in visual
   *   top-to-bottom z-order, eliminating both far-away phantom hover (few cards) and right-shift
   *   offset (many cards).
   * - Smoothly interpolates analog position inside the hit card's visual strip (and bridges the
   *   tiny push-apart seam between adjacent cards) for a silky, accurate wave at any hand size 1..20.
   */
  const handleHandMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (heldDrag) return;
    const count = sortedHand.length;
    if (count === 0) {
      analogHoverRef.current = null;
      if (hoveredCardId !== null) setHoveredCardId(null);
      return;
    }

    const x = e.clientX;
    const y = e.clientY;
    const vRects = cardVisualRefs.current
      .slice(0, count)
      .map((el) => el?.getBoundingClientRect() ?? null);

    // Build visual z-order check list: currently hovered card is on top (z=45), then right-to-left (z=10+i)
    const curHoverIdx = hoveredCardId ? sortedHand.findIndex((c) => c.id === hoveredCardId) : -1;
    const checkOrder: number[] = [];
    if (curHoverIdx >= 0 && curHoverIdx < count) {
      checkOrder.push(curHoverIdx);
    }
    for (let i = count - 1; i >= 0; i--) {
      if (i !== curHoverIdx) checkOrder.push(i);
    }

    // 1. Exact hit-test against actual rendered card boxes (tight 2px edge tolerance — ZERO far-away hover!)
    let hitIdx = -1;
    for (const i of checkOrder) {
      const vr = vRects[i];
      if (!vr) continue;
      if (x >= vr.left - 1 && x <= vr.right + 1 && y >= vr.top - 2 && y <= vr.bottom + 4) {
        hitIdx = i;
        break;
      }
    }

    // 2. If cursor is gliding across the tiny opened seam directly between two adjacent cards, bridge smoothly
    if (hitIdx === -1 && count >= 2) {
      for (let i = 0; i < count - 1; i++) {
        const leftVr = vRects[i];
        const rightVr = vRects[i + 1];
        if (!leftVr || !rightVr) continue;
        const seamTop = Math.min(leftVr.top, rightVr.top);
        const seamBottom = Math.max(leftVr.bottom, rightVr.bottom);
        if (x > leftVr.right && x < rightVr.left && y >= seamTop && y <= seamBottom) {
          const seamT = (x - leftVr.right) / Math.max(1, rightVr.left - leftVr.right);
          const seamAnalog = Math.max(0, Math.min(count - 1, i + 0.4 + seamT * 0.2));
          analogHoverRef.current = seamAnalog;
          const nearest = Math.round(seamAnalog);
          const nextId = sortedHand[nearest]?.id ?? null;
          if (nextId !== hoveredCardId) setHoveredCardId(nextId);
          return;
        }
      }
    }

    // 3. Outside all actual cards -> clear hover immediately!
    if (hitIdx === -1) {
      analogHoverRef.current = null;
      if (hoveredCardId !== null) setHoveredCardId(null);
      return;
    }

    // 4. Compute exact continuous analog offset centered cleanly on the hit card's visible horizontal span
    const vr = vRects[hitIdx]!;
    const nextVr = hitIdx < count - 1 ? vRects[hitIdx + 1] : null;
    // Visible span of hitIdx: full width if it's on top (hovered) or rightmost, else up to next card's left edge
    const visLeft = vr.left;
    const visRight =
      hitIdx === curHoverIdx || hitIdx === count - 1 || !nextVr
        ? vr.right
        : Math.min(vr.right, Math.max(vr.left + 12, nextVr.left));
    const visCenter = (visLeft + visRight) / 2;
    const halfSpan = Math.max(10, (visRight - visLeft) / 2);

    // Subtle analog micro-shift within [-0.36, +0.36] around hitIdx so hovered card peaks cleanly at center
    // and never prematurely flips to an adjacent card while cursor is still inside hitIdx!
    let frac = ((x - visCenter) / halfSpan) * 0.36;
    if (hitIdx === 0 && frac < 0) frac = 0;
    if (hitIdx === count - 1 && frac > 0) frac = 0;

    const analogH = Math.max(0, Math.min(count - 1, hitIdx + frac));
    analogHoverRef.current = analogH;

    const matchedId = sortedHand[hitIdx].id;
    if (matchedId !== hoveredCardId) {
      setHoveredCardId(matchedId);
    }
  };

  return (
    <div
      ref={tableRef}
      onClick={() => {
        if (suppressRootClickRef.current) return;
        // Clicking anywhere outside cards / action controls clears current card selection & closes emoji picker
        if (showEmojiPicker) setShowEmojiPicker(false);
        if (selectedIds.length > 0 || choosingTarget || hoveredCardId !== null) {
          setSelectedIds([]);
          setChoosingTarget(false);
          setHoveredTargetId(null);
          analogHoverRef.current = null;
          setHoveredCardId(null);
          onHoverTarget(null);
        }
      }}
      className={[
        'relative h-screen w-full table-felt flex flex-col justify-between overflow-hidden select-none',
        quakeHeavy ? 'animate-quake-heavy' : '',
      ].join(' ')}
    >
      {/* Frameless Legendary Showcases with Curved Circular Podium Pixel Text & Animated Emperor Cat */}
      <LegendaryShowcase
        alterBurst={alterBurst}
        copiesBurst={copiesBurst}
        bargainBurst={bargainBurst}
        superCatBurst={superCatBurst}
      />

      {/* Live 60fps Physics Held Card Overlay */}
      <HeldCardOverlay held={heldDrag} pointerRef={dragPointerRef} />

      {/* Rubber-Band Snap-Back Returning Cards & Avengers Endgame "Chưa tới lượt" Pixel Dust Toast */}
      <SnapReturnOverlay returns={returningFlights} snapToasts={snapToasts} />

      {/* Flying Card, Touchdown Dust/Fire/Lightning, Sword Strike, Epic Explosion & Emoji Bubble Overlay */}
      <FlyingCardLayer
        flights={flights}
        landEffects={landEffects}
        swordStrikes={swordStrikes}
        explosions={explosions}
        emojiBubbles={emojiBubbles}
      />

      {/* Dynamic Curved SVG Target Arrow */}
      <TargetArrow arrow={displayedArrow} containerRef={tableRef} />

      {/* === TOP PIXEL HUD BAR === */}
      <header className="relative z-30 flex items-center justify-between px-3 sm:px-5 py-2 bg-[#100b17]/90 border-b-2 border-black shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="font-display text-sm sm:text-base text-amber-300 tracking-tight">
            MÈO NỔ
          </div>
          <span className="bg-amber-400/15 border border-amber-300/40 px-2 py-0.5 text-[11px] font-pixel text-amber-200">
            #{game.roomCode}
          </span>
          {currentTurnPlayer && game.status === 'PLAYING' && (
            <span
              className={[
                'hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-extrabold border-2 border-black',
                isMyTurn
                  ? 'bg-emerald-500 text-emerald-950'
                  : 'bg-zinc-800 text-amber-100',
              ].join(' ')}
            >
              {isMyTurn ? '★ LƯỢT BẠN' : `Lượt: ${currentTurnPlayer.name}`}
              {game.turnsRemaining > 1 && (
                <span className="bg-red-600 px-1 text-[10px] text-white border border-black">
                  x{game.turnsRemaining}
                </span>
              )}
              {turnRemainingSec !== null && !isBusy && (
                <span
                  className={[
                    'inline-flex items-center gap-0.5 px-1.5 text-[10px] font-pixel border border-black',
                    isTurnUrgent
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-black/40 text-amber-200',
                  ].join(' ')}
                >
                  <Clock className="w-2.5 h-2.5" />
                  {turnRemainingSec}s
                </span>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setShowLog((v) => !v)}
            className="pixel-btn flex items-center gap-1 bg-zinc-800 px-2.5 py-1 text-xs font-bold text-amber-100 cursor-pointer"
          >
            <ScrollText className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">Nhật ký</span>
          </button>

          <button
            onClick={onOpenRules}
            className="pixel-btn flex items-center gap-1 bg-zinc-800 px-2.5 py-1 text-xs font-bold text-amber-100 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">Luật chơi</span>
          </button>

          <BgmVolumeControl volume={bgmVolume} onChange={onChangeBgmVolume} />

          <button
            onClick={onToggleMute}
            className="pixel-btn flex h-7 w-7 items-center justify-center bg-zinc-800 text-amber-100 cursor-pointer"
            title={muted ? 'Bật hiệu ứng âm thanh (SFX)' : 'Tắt hiệu ứng âm thanh (SFX)'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onLeaveRoom}
            className="pixel-btn flex items-center gap-1 bg-red-900 px-2.5 py-1 text-xs font-bold text-red-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Thoát</span>
          </button>
        </div>
      </header>

      {/* === MAIN ROUND-TABLE ARENA (Players Seated Around the Table) === */}
      <main
        className={[
          'relative flex-1 min-h-0 flex items-center justify-center px-3 pt-[112px] pb-12',
          isReactionWindowOpen ? 'z-[38]' : 'z-10',
        ].join(' ')}
      >
        {/* Oval Pixel Wooden-Rim Felt Table Mat — Positioned cleanly below top-row seats with zero overlap */}
        <div
          data-table-zone="play-mat"
          className={[
            'relative w-[86%] max-w-[680px] h-full min-h-[240px] max-h-[304px] rounded-[96px] sm:rounded-[132px] pixel-table-mat flex items-center justify-center transition-all duration-150',
            dragOverCenter
              ? 'ring-4 ring-amber-300 shadow-[0_0_45px_rgba(250,204,21,0.45)]'
              : heldDrag && (isMyTurn || isMyBombDefuse)
                ? 'ring-2 ring-amber-300/60'
                : '',
          ].join(' ')}
        >
          {/* Visual generous drop hint inside center felt mat while holding/dragging a card */}
          {heldDrag && (isMyTurn || isMyBombDefuse) && !dragOverOppId && (
            <div
              className={[
                'pointer-events-none absolute inset-4 rounded-[84px] sm:rounded-[124px] border-2 border-dashed flex items-end justify-center pb-3 transition-colors',
                dragOverCenter
                  ? 'border-amber-300 bg-amber-400/15'
                  : 'border-amber-200/45 bg-amber-400/5',
              ].join(' ')}
            >
              <span className="rounded-full bg-black/75 px-3.5 py-1 text-xs font-extrabold text-amber-200 border border-amber-300/40 shadow">
                {isMyBombDefuse
                  ? '🛡️ Thả lá Gỡ Bom vào đây để gỡ Mèo Nổ!'
                  : '✨ Thả bài vào vùng bàn này để đánh (hoặc thả lên đối thủ để nhắm mục tiêu)'}
              </span>
            </div>
          )}

          {/* Subtle Arcade-Style Chasing LED Arrows around Tabletop Rim */}
          <ArcadeDirectionTrack direction={game.direction} />

          {/* Central Two Piles: Draw Pile + Discard Pile */}
          <div className="flex items-center justify-center gap-6 sm:gap-14 z-10">
            {/* DRAW PILE */}
            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                data-table-zone="deck"
                disabled={!isMyTurn || isBusy || game.deckCount === 0}
                onClick={onDrawCard}
                className={[
                  'relative group focus:outline-none',
                  isMyTurn && !isBusy && game.deckCount > 0
                    ? 'cursor-pointer'
                    : 'cursor-default opacity-90',
                ].join(' ')}
                title={isMyTurn ? 'Bấm để bốc 1 lá và kết thúc lượt' : 'Sấp bài bốc'}
              >
                {game.deckCount > 2 && (
                  <div
                    className={[
                      'absolute -bottom-2 -right-2 opacity-80 pointer-events-none',
                      isShufflingDeck ? 'animate-riffle-r1' : '',
                    ].join(' ')}
                  >
                    <CardBack size="md" />
                  </div>
                )}
                {game.deckCount > 1 && (
                  <div
                    className={[
                      'absolute -bottom-1 -right-1 opacity-90 pointer-events-none',
                      isShufflingDeck ? 'animate-riffle-l1' : '',
                    ].join(' ')}
                  >
                    <CardBack size="md" />
                  </div>
                )}

                {/* Extra physical riffle-interleaving card layers & golden sparkles during SHUFFLE (no text badge!) */}
                {isShufflingDeck && (
                  <>
                    <div className="absolute inset-0 pointer-events-none z-10 animate-riffle-l2">
                      <CardBack size="md" className="ring-2 ring-amber-300/85" />
                    </div>
                    <div className="absolute inset-0 pointer-events-none z-20 animate-riffle-r2">
                      <CardBack size="md" className="ring-2 ring-amber-200/90" />
                    </div>
                    {[
                      { rx: '-66px', ry: '-42px', delay: '60ms' },
                      { rx: '68px', ry: '-38px', delay: '120ms' },
                      { rx: '-58px', ry: '34px', delay: '220ms' },
                      { rx: '60px', ry: '30px', delay: '290ms' },
                      { rx: '0px', ry: '-62px', delay: '180ms' },
                    ].map((sp, sIdx) => (
                      <span
                        key={sIdx}
                        style={
                          {
                            '--rx': sp.rx,
                            '--ry': sp.ry,
                            animationDelay: sp.delay,
                          } as React.CSSProperties
                        }
                        className="pointer-events-none absolute top-1/2 left-1/2 z-40 text-amber-300 text-base font-black drop-shadow-[0_0_8px_rgba(250,204,21,0.95)] animate-riffle-spark"
                      >
                        ✦
                      </span>
                    ))}
                  </>
                )}

                <div
                  className={[
                    'relative z-30',
                    isMyTurn && !isBusy ? 'group-hover:-translate-y-1.5 transition-transform' : '',
                    isShufflingDeck ? 'animate-riffle-top' : '',
                  ].join(' ')}
                >
                  {game.deckCount > 0 ? (
                    <CardBack
                      size="md"
                      className={
                        isShufflingDeck
                          ? 'ring-4 ring-amber-300 shadow-[0_0_36px_rgba(250,204,21,0.85)]'
                          : isMyTurn && !isBusy
                            ? 'ring-2 ring-amber-300 shadow-[0_0_24px_rgba(250,204,21,0.35)]'
                            : ''
                      }
                    />
                  ) : (
                    <div className="w-[126px] h-[178px] border-2 border-dashed border-white/30 flex items-center justify-center text-xs font-bold text-white/40">
                      Hết bài
                    </div>
                  )}
                </div>

                {/* Pixel Numeric Remaining Badge */}
                <div className="absolute -top-3 -right-3 z-40 flex h-10 min-w-10 px-2 items-center justify-center bg-amber-400 text-zinc-950 font-display text-base border-2 border-black shadow-[3px_3px_0_#000]">
                  {game.deckCount}
                </div>
              </button>
              <div className="bg-black/55 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200 border border-black rounded">
                Sấp bài: {game.deckCount}
              </div>
            </div>

            {/* DISCARD PILE — Clean frameless tabletop pile (no unnecessary rounded box) */}
            <div className="flex flex-col items-center gap-1.5">
              <div
                data-table-zone="discard"
                onMouseEnter={() => setIsHoveringDiscard(true)}
                onMouseLeave={() => setIsHoveringDiscard(false)}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowHistory(true);
                }}
                title="Di chuột để soi lá bài bỏ — bấm để xem lịch sử bài bỏ"
                className={[
                  'relative w-36 h-48 sm:w-44 sm:h-52 flex items-center justify-center transition-transform duration-150 cursor-pointer',
                  dragOverCenter ? 'scale-105' : '',
                ].join(' ')}
              >
                {visibleDiscards.length === 0 ? (
                  <div className="text-center px-2 pointer-events-none">
                    <div className="text-xs font-bold text-emerald-100/45">
                      {isMyTurn ? 'Kéo bài thả vào bàn!' : 'Khu bài bỏ'}
                    </div>
                  </div>
                ) : (
                  visibleDiscards.map((card, idx) => {
                    const isTop = idx === visibleDiscards.length - 1;
                    const rot = card.angle ?? 0;
                    const ox = card.offsetX ?? 0;
                    const oy = card.offsetY ?? 0;
                    return (
                      <div
                        key={card.id}
                        style={{
                          transform: `translate(${ox}px, ${oy}px) rotate(${rot}deg)`,
                          zIndex: idx + 1,
                        }}
                        className="absolute transition-transform duration-200 pointer-events-none"
                      >
                        <PlayingCard
                          type={card.type}
                          copiedType={card.copiedType}
                          size="md"
                          className={isTop ? '' : 'opacity-90'}
                        />
                      </div>
                    );
                  })
                )}
              </div>

              <button
                onClick={() => setShowHistory(true)}
                className="inline-flex items-center gap-1 bg-black/55 px-2 py-0.5 text-[10px] font-pixel uppercase text-amber-200 border border-black hover:text-amber-300 cursor-pointer"
              >
                <History className="w-3 h-3" />
                Bài bỏ ({game.discardPile.length})
              </button>
            </div>
          </div>

          {/* Target selection floating prompt */}
          {choosingTarget && (
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 pixel-panel bg-amber-950/95 px-3.5 py-1.5 text-xs font-extrabold text-amber-200 whitespace-nowrap">
              <Crosshair className="w-4 h-4 text-amber-400 animate-spin" />
              Bấm chọn 1 người chơi quanh bàn cho [{selectionInfo.label}]
              <button
                onClick={() => {
                  setChoosingTarget(false);
                  setHoveredTargetId(null);
                  onHoverTarget(null);
                }}
                className="ml-1 bg-black/40 p-0.5 hover:bg-black/70 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* === CARTOON PIXEL-CAT HUD 5-SECOND REACTION BAR (Flush RIGHT BELOW tabletop bottom rim — ZERO overlap!) === */}
          {isReactionWindowOpen && game.pendingAction && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-[540px] cat-pixel-popover px-3 pt-2 pb-2.5"
            >
              {/* Twin Cute Pixel Cat Ears matching the main HUD consoles */}
              <svg
                viewBox="0 0 14 10"
                shapeRendering="crispEdges"
                className="pointer-events-none absolute -top-[12px] left-5 w-5 h-3.5 pixel-art-crisp"
              >
                <rect x="5" y="0" width="4" height="2" fill="#09090b" />
                <rect x="3" y="2" width="8" height="2" fill="#09090b" />
                <rect x="1" y="4" width="12" height="3" fill="#09090b" />
                <rect x="0" y="7" width="14" height="3" fill="#09090b" />
                <rect x="5" y="2" width="4" height="2" fill="#fde68a" />
                <rect x="3" y="4" width="8" height="3" fill="#f59e0b" />
                <rect x="2" y="7" width="10" height="3" fill="#f59e0b" />
                <rect x="5" y="5" width="4" height="2" fill="#fda4af" />
                <rect x="4" y="7" width="6" height="2" fill="#fda4af" />
              </svg>
              <svg
                viewBox="0 0 14 10"
                shapeRendering="crispEdges"
                className="pointer-events-none absolute -top-[12px] right-5 w-5 h-3.5 pixel-art-crisp"
              >
                <rect x="5" y="0" width="4" height="2" fill="#09090b" />
                <rect x="3" y="2" width="8" height="2" fill="#09090b" />
                <rect x="1" y="4" width="12" height="3" fill="#09090b" />
                <rect x="0" y="7" width="14" height="3" fill="#09090b" />
                <rect x="5" y="2" width="4" height="2" fill="#fde68a" />
                <rect x="3" y="4" width="8" height="3" fill="#f59e0b" />
                <rect x="2" y="7" width="10" height="3" fill="#f59e0b" />
                <rect x="5" y="5" width="4" height="2" fill="#fda4af" />
                <rect x="4" y="7" width="6" height="2" fill="#fda4af" />
              </svg>

              {/* Inner Pixel Well matching HUD card inspector & chat */}
              <div className="cat-pixel-well px-2.5 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={[
                        'inline-flex items-center gap-1 rounded-[3px] px-1.5 py-0.5 text-[9.5px] font-pixel uppercase border border-black shadow-sm',
                        game.pendingAction.nopeCount % 2 === 1
                          ? 'bg-blue-600 text-white'
                          : 'bg-amber-400 text-zinc-950',
                      ].join(' ')}
                    >
                      <svg
                        viewBox="0 0 10 9"
                        shapeRendering="crispEdges"
                        className="w-2.5 h-2.5 pixel-art-crisp shrink-0"
                      >
                        <rect x="1" y="2" width="2" height="2" fill="currentColor" />
                        <rect x="3" y="0" width="2" height="2" fill="currentColor" />
                        <rect x="5" y="0" width="2" height="2" fill="currentColor" />
                        <rect x="7" y="2" width="2" height="2" fill="currentColor" />
                        <rect x="2" y="4" width="6" height="4" fill="currentColor" />
                        <rect x="3" y="8" width="4" height="1" fill="currentColor" />
                      </svg>
                      {game.pendingAction.nopeCount % 2 === 1 ? 'BỊ CHẶN!' : 'CHỜ PHẢN ỨNG'}
                    </span>
                    <span className="text-xs sm:text-[13px] font-extrabold text-amber-50 truncate">
                      {game.pendingAction.actorName} đánh{' '}
                      <span className="text-amber-300">
                        [
                        {game.pendingAction.kind === 'COMBO_5'
                          ? 'Combo 5 Lá Mèo'
                          : getCardDef(game.pendingAction.effectiveType).name}
                        ]
                      </span>
                      {game.pendingAction.targetName && (
                        <span> → {game.pendingAction.targetName}</span>
                      )}
                    </span>
                  </div>
                  {game.pendingAction.nopeCount > 0 && (
                    <div className="text-[10.5px] font-bold text-cyan-300 mt-0.5">
                      Chuỗi ĐÉO!: {game.pendingAction.nopeCount} lần (cuối:{' '}
                      {game.pendingAction.lastNopeByName})
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-[3px] bg-[#251934] border border-amber-400/50 px-1.5 py-0.5 font-pixel text-xs text-amber-300 tabular-nums">
                    {(nopeRemainingMs / 1000).toFixed(1)}s
                  </span>

                  {(canICounter || canINope) && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {canICounter && (
                        <button
                          onClick={onCounter}
                          className="cat-pixel-btn bg-orange-500 px-3 py-1.5 text-xs font-black text-white animate-pulse cursor-pointer"
                        >
                          🛡️ PHẢN ĐÒN! ({myUnlockedCounterCount})
                        </button>
                      )}
                      {canINope && (
                        <button
                          onClick={onNope}
                          className="cat-pixel-btn bg-blue-600 px-3 py-1.5 text-xs font-black text-white animate-pulse cursor-pointer"
                        >
                          {game.pendingAction.nopeCount % 2 === 1
                            ? `PHẢN CHẶN! (${myUnlockedNopeCount})`
                            : `ĐÉO! (${myUnlockedNopeCount})`}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Stepped Pixel Countdown Bar matching Player HUD timer bar */}
              <div className="mt-2 h-2.5 w-full bg-[#170f24] border-2 border-black p-[1px] overflow-hidden">
                <div
                  className={[
                    'h-full transition-all duration-75',
                    game.pendingAction.nopeCount % 2 === 1
                      ? 'bg-blue-500'
                      : 'bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400',
                  ].join(' ')}
                  style={{ width: `${nopeProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* === SEATED OPPONENTS AROUND THE TABLE === */}
        {opponents.map((opp, idx) => {
          const av = AVATAR_OPTIONS.find((a) => a.id === opp.avatarId) ?? AVATAR_OPTIONS[0];
          const isTurn = game.currentTurnPlayerId === opp.playerId;
          const canTarget = choosingTarget && isValidTargetFor(opp, selectionInfo, selectedIds.length);
          const { posClass, bombSide, isTopRow } = getSeatLayout(idx, opponents.length);
          const miniCards = Math.min(8, opp.cardCount);
          const extraMiniCards = Math.max(0, opp.cardCount - miniCards);
          const isTargetHighlight = canTarget || dragOverOppId === opp.playerId;
          const isOppBombDefuse =
            game.interaction?.type === 'BOMB_DEFUSE' && game.interaction.playerId === opp.playerId;
          const bombPosClass =
            bombSide === 'right'
              ? 'left-full ml-3 top-1/2 -translate-y-1/2'
              : 'right-full mr-3 top-1/2 -translate-y-1/2';
          const miniSidePosClass =
            bombSide === 'right'
              ? 'right-full mr-2.5 top-1/2 -translate-y-1/2'
              : 'left-full ml-2.5 top-1/2 -translate-y-1/2';

          return (
            <div
              key={opp.playerId}
              data-player-anchor={opp.playerId}
              onMouseDown={(e) => {
                // Keep blinking caret inside chat input when clicking an opponent to insert @Name!
                if (!canTarget) e.preventDefault();
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (canTarget) {
                  handleSelectTarget(opp);
                } else {
                  chatTagRef.current?.(opp.name);
                }
              }}
              onMouseEnter={() => {
                if (canTarget) {
                  setHoveredTargetId(opp.playerId);
                  onHoverTarget(opp.playerId, selectionInfo.label);
                }
              }}
              onMouseLeave={() => {
                if (canTarget) {
                  setHoveredTargetId(null);
                  onHoverTarget(null);
                }
              }}
              title={
                canTarget
                  ? `Chọn ${opp.name} làm mục tiêu`
                  : `Bấm để tag @${opp.name} vào khung chat`
              }
              className={[
                'absolute flex flex-col items-center gap-1.5 transition-all duration-150',
                canTarget ? 'z-30' : 'z-20',
                posClass,
              ].join(' ')}
            >
              {/* Expanded generous hit-zone halo when choosing target (+32px X, +24px Y) for effortless targeting */}
              {canTarget && (
                <div
                  aria-hidden
                  className={[
                    'absolute -inset-x-8 -inset-y-6 rounded-3xl border-2 border-dashed transition-all duration-150',
                    hoveredTargetId === opp.playerId
                      ? 'border-amber-300 bg-amber-400/18 shadow-[0_0_28px_rgba(250,204,21,0.35)]'
                      : 'border-amber-300/45 bg-amber-400/5 hover:border-amber-300 hover:bg-amber-400/15',
                  ].join(' ')}
                />
              )}
              {/* Upgraded High-Clarity Opponent Seat Frame — dedicated arrow anchor */}
              <div
                data-arrow-anchor={opp.playerId}
                className={[
                  'relative pixel-panel px-3 py-2 min-w-[168px] sm:min-w-[202px] transition-all duration-150',
                  !opp.alive
                    ? 'bg-zinc-900/85 opacity-55 grayscale border-zinc-700'
                    : isTargetHighlight
                      ? 'bg-gradient-to-b from-amber-800/95 to-amber-950/95 ring-4 ring-amber-300 scale-105 cursor-pointer'
                      : isTurn
                        ? 'bg-gradient-to-b from-[#0b3b2c]/95 to-[#071f18]/95 seat-active-turn scale-[1.03]'
                        : 'bg-gradient-to-b from-[#211734]/94 to-[#140e20]/94 opacity-92',
                ].join(' ')}
              >
                {/* Floating Top Status Beacon: Target Pick OR Active Turn Indicator */}
                {isTargetHighlight ? (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-zinc-950 border-2 border-black shadow whitespace-nowrap">
                    <Crosshair className="w-3 h-3" /> CHỌN MỤC TIÊU
                  </span>
                ) : isTurn && opp.alive ? (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-0.5 text-[10px] font-black text-emerald-950 border-2 border-black shadow-[0_0_14px_rgba(52,211,153,0.85)] whitespace-nowrap">
                    <span className="h-2 w-2 rounded-full bg-emerald-950 animate-ping" />
                    ★ ĐANG TỚI LƯỢT
                  </span>
                ) : null}

                {/* Top Row: Portrait Avatar + Name + Precise Hand Count */}
                <div className="flex items-center gap-2.5">
                  <div className="relative shrink-0">
                    <span
                      className={[
                        'flex h-10 w-10 items-center justify-center rounded-xl border-2 shadow-[2px_2px_0_#000] p-0.5',
                        isTurn && opp.alive
                          ? 'border-emerald-300 ring-2 ring-emerald-400/50'
                          : 'border-black',
                      ].join(' ')}
                      style={{ backgroundColor: av.bg }}
                    >
                      <PixelAvatar avatarId={av.id} dead={!opp.alive} className="w-9 h-9" />
                    </span>
                    {opp.isBot ? (
                      <span
                        title="Bot AI"
                        className="absolute -bottom-1 -right-1 rounded-md bg-cyan-400 p-0.5 text-zinc-950 border border-black shadow"
                      >
                        <Bot className="w-3 h-3" />
                      </span>
                    ) : opp.botTakeover && opp.alive ? (
                      <span
                        title={`${opp.name} đang rời máy — Bot đang tự động chơi thay`}
                        className="absolute -bottom-1 -right-1 rounded-md bg-amber-400 p-0.5 text-zinc-950 border border-black shadow animate-pulse"
                      >
                        <Bot className="w-3 h-3" />
                      </span>
                    ) : (
                      <span
                        title={opp.connected ? 'Trực tuyến' : 'Mất kết nối'}
                        className={[
                          'absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-black',
                          opp.connected ? 'bg-emerald-400' : 'bg-rose-500',
                        ].join(' ')}
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={[
                          'font-extrabold text-xs sm:text-[13px] truncate max-w-[110px] sm:max-w-[126px]',
                          isTurn && opp.alive ? 'text-emerald-100' : 'text-amber-50',
                        ].join(' ')}
                      >
                        {opp.name}
                      </span>
                    </div>

                    {opp.alive ? (
                      <div className="flex items-center flex-wrap gap-1.5 mt-1">
                        {/* Crisp High-Accuracy Card Count Badge */}
                        <span
                          title={`Đang cầm chính xác ${opp.cardCount} lá trên tay`}
                          className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 border border-amber-300/35 text-[11px] font-black text-amber-100 tabular-nums"
                        >
                          <span className="inline-block w-2.5 h-3.5 rounded-[2px] card-back-pattern border border-amber-200/90 shrink-0" />
                          <span>{opp.cardCount}</span>
                          <span className="text-[9.5px] font-bold text-amber-200/75">lá</span>
                        </span>

                        {/* Locked Cards Badge */}
                        {opp.lockedCount > 0 && (
                          <span
                            title={`${opp.lockedCount} lá đang bị khóa bởi Lock`}
                            className="inline-flex items-center gap-0.5 rounded-md bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white border border-black tabular-nums"
                          >
                            <Lock className="w-2.5 h-2.5" />
                            {opp.lockedCount} khóa
                          </span>
                        )}

                        {/* Small Bot-Takeover Pill when human opponent is away */}
                        {!opp.isBot && opp.botTakeover && (
                          <span
                            title="Người chơi đang rời máy — Bot đang chơi hộ"
                            className="inline-flex items-center gap-0.5 rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[9.5px] font-black text-amber-300 border border-amber-400/50"
                          >
                            <Bot className="w-2.5 h-2.5" />
                            Bot thay
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 mt-1 rounded-md bg-rose-950/90 px-2 py-0.5 border border-rose-500/40 text-[10px] font-black text-rose-300">
                        <Skull className="w-3 h-3" /> ĐÃ NỔ • BỊ LOẠI
                      </div>
                    )}
                  </div>
                </div>

                {/* Clear Draw-Turns Obligation Row (when it's this opponent's turn!) */}
                {isTurn && opp.alive && (
                  <div className="mt-1.5 pt-1.5 border-t border-white/10 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={[
                          'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-black border border-black',
                          game.turnsRemaining > 1
                            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.75)] animate-pulse'
                            : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
                        ].join(' ')}
                      >
                        {game.turnsRemaining > 1
                          ? `🔥 PHẢI BỐC ×${game.turnsRemaining} LƯỢT`
                          : '🃏 Bốc: 1 lượt'}
                      </span>

                      {turnRemainingSec !== null && !isBusy ? (
                        <span
                          className={[
                            'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-pixel border border-black tabular-nums',
                            isTurnUrgent
                              ? 'bg-red-600 text-white animate-pulse'
                              : 'bg-black/60 text-amber-200',
                          ].join(' ')}
                        >
                          <Clock className="w-3 h-3" />
                          {turnRemainingSec}s
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-300/90">
                          ⏳ Đang xử lý...
                        </span>
                      )}
                    </div>

                    {/* High-Visibility Countdown Progress Bar */}
                    {turnRemainingSec !== null && !isBusy && (
                      <div className="h-2.5 w-full rounded-full bg-black/75 border border-black/90 p-[1px] overflow-hidden shadow-inner">
                        <div
                          className={[
                            'h-full rounded-full transition-all duration-100',
                            isTurnUrgent
                              ? 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-300 shadow-[0_0_10px_rgba(239,68,68,0.9)]'
                              : turnProgress < 45
                                ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                                : 'bg-gradient-to-r from-emerald-500 to-teal-300',
                          ].join(' ')}
                          style={{ width: `${turnProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Face-up Exploding Kitten card placed HORIZONTALLY BESIDE the seat (never overlapping piles!) */}
                {isOppBombDefuse && game.interaction?.type === 'BOMB_DEFUSE' && (
                  <div
                    className={[
                      'pointer-events-none absolute z-40',
                      bombPosClass,
                    ].join(' ')}
                  >
                    <div className="relative">
                      <PlayingCard
                        type="EXPLODING_KITTEN"
                        size="sm"
                        showHint={false}
                        className="ring-4 ring-orange-400 shadow-[0_0_26px_rgba(249,115,22,0.9)]"
                      />
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-extrabold text-white border border-black shadow whitespace-nowrap animate-pulse">
                        💣 {(Math.max(0, game.interaction.endsAt - nowMs) / 1000).toFixed(1)}s
                      </span>
                    </div>
                  </div>
                )}

                {/* For top-row seats: tuck mini fanned card-backs horizontally beside seat to keep top height compact! */}
                {isTopRow && opp.alive && miniCards > 0 && (
                  <div
                    className={[
                      'hidden md:flex items-center pointer-events-none absolute',
                      miniSidePosClass,
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-center -space-x-2.5">
                      {Array.from({ length: miniCards }).map((_, ci) => {
                        const mMid = (miniCards - 1) / 2;
                        const mRot = (ci - mMid) * 5;
                        const isLockedMini = ci < opp.lockedCount;
                        return (
                          <div
                            key={ci}
                            style={{ transform: `rotate(${mRot}deg)` }}
                            className={[
                              'w-5 h-7 rounded-[2px] card-back-pattern border border-amber-200/90 shadow-[1px_1px_0_#000] flex items-center justify-center',
                              isLockedMini ? 'ring-1 ring-red-500' : '',
                            ].join(' ')}
                          >
                            {isLockedMini && <Lock className="w-2.5 h-2.5 text-red-300" />}
                          </div>
                        );
                      })}
                    </div>
                    {extraMiniCards > 0 && (
                      <span className="ml-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-black text-amber-300 border border-amber-300/40">
                        +{extraMiniCards}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* For side seats (left/right): keep mini fanned card-backs neatly underneath the seat */}
              {!isTopRow && opp.alive && miniCards > 0 && (
                <div className="hidden sm:flex items-center justify-center pointer-events-none">
                  <div className="flex items-center justify-center -space-x-2">
                    {Array.from({ length: miniCards }).map((_, ci) => {
                      const mMid = (miniCards - 1) / 2;
                      const mRot = (ci - mMid) * 5.5;
                      const isLockedMini = ci < opp.lockedCount;
                      return (
                        <div
                          key={ci}
                          style={{ transform: `rotate(${mRot}deg)` }}
                          className={[
                            'w-5 h-7 rounded-[2px] card-back-pattern border border-amber-200/90 shadow-[1px_1px_0_#000] flex items-center justify-center',
                            isLockedMini ? 'ring-1 ring-red-500' : '',
                          ].join(' ')}
                        >
                          {isLockedMini && <Lock className="w-2.5 h-2.5 text-red-300" />}
                        </div>
                      );
                    })}
                  </div>
                  {extraMiniCards > 0 && (
                    <span className="ml-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-black text-amber-300 border border-amber-300/40">
                      +{extraMiniCards}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* === MY FACE-UP BOMB ALERT & 5S DEFUSE BUTTON (above my seat/hand) === */}
        {isMyBombDefuse && game.interaction?.type === 'BOMB_DEFUSE' && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 pixel-panel bg-gradient-to-r from-[#3a0a0a]/95 via-[#240606]/95 to-[#3a0a0a]/95 px-5 py-3 border-2 border-orange-400 shadow-[0_0_35px_rgba(239,68,68,0.65)]">
            <div className="shrink-0">
              <PlayingCard
                type="EXPLODING_KITTEN"
                size="sm"
                showHint={false}
                className="ring-2 ring-orange-300"
              />
            </div>
            <div className="flex flex-col gap-2 min-w-[200px] sm:min-w-[260px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg text-orange-300">
                  💣 BỐC TRÚNG MÈO NỔ!
                </span>
                <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-pixel text-white border border-black animate-pulse">
                  {(Math.max(0, game.interaction.endsAt - nowMs) / 1000).toFixed(1)}s
                </span>
              </div>
              <div className="h-2 w-full bg-black/70 border border-black overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-500 via-orange-400 to-amber-300 transition-all duration-75"
                  style={{
                    width: `${Math.min(100, (Math.max(0, game.interaction.endsAt - nowMs) / (game.interaction.durationSeconds * 1000)) * 100)}%`,
                  }}
                />
              </div>
              <button
                onClick={onUseDefuse}
                className="pixel-btn w-full bg-emerald-400 py-2 text-sm font-black text-emerald-950 animate-pulse cursor-pointer"
              >
                🛡️ ĐÁNH LÁ GỠ BOM NGAY!
              </button>
              <div className="text-[11px] font-semibold text-orange-200/80">
                Hoặc bấm / kéo lá Gỡ Bom dưới tay (hết 5s sẽ tự đánh).
              </div>
            </div>
          </div>
        )}

        {/* Toast Error Banner */}
        {errorMsg && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 pixel-panel bg-red-950/95 px-4 py-2 text-xs font-extrabold text-red-100">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
            <button onClick={onClearError} className="ml-1 text-red-300 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Random Starting Player Announcement Banner at Match Start */}
        {starterBanner && !errorMsg && (
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 animate-arcane-burst">
            <div className="rounded-2xl bg-gradient-to-r from-[#1b122b]/95 via-[#281b40]/95 to-[#1b122b]/95 px-6 py-3 border-2 border-amber-300 shadow-[0_0_38px_rgba(250,204,21,0.65)] text-center">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                🎲 Bốc thăm ngẫu nhiên lượt đầu
              </div>
              <div className="font-display text-xl sm:text-2xl text-white mt-0.5 drop-shadow-[0_2px_0_#000]">
                {starterBanner.isMe
                  ? 'BẠN ĐI ĐẦU TIÊN!'
                  : `${starterBanner.name} ĐI ĐẦU TIÊN!`}
              </div>
            </div>
          </div>
        )}
        {/* Dedicated arrow anchor for MY seat right on the bottom tabletop rim —
            ensures arrows NEVER overlap my HUD buttons or fanned hand cards! */}
        <div
          data-arrow-anchor={game.myPlayerId}
          className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-12 h-2"
        />
      </main>

      {/* Subtle bottom vignette strictly BEHIND both Arcade HUDs and fanned hand (never dims HUD!) */}
      <div className="pointer-events-none fixed bottom-0 inset-x-0 h-28 z-[5] bg-gradient-to-t from-[#090610]/85 to-transparent" />

      {/* Dual-Corner Game Arcade HUD (2 separate blocks on Bottom-Left & 2 separate blocks on Bottom-Right) */}
      <ArcadePlayerHud
        me={me}
        myPlayerId={game.myPlayerId}
        handCount={sortedHand.length}
        deckCount={game.deckCount}
        turnsRemaining={game.turnsRemaining}
        isMyTurn={isMyTurn}
        isBusy={isBusy}
        isDanger={isMyBombDefuse}
        turnRemainingSec={turnRemainingSec}
        turnProgress={turnProgress}
        isTurnUrgent={isTurnUrgent}
        hoveredCard={
          hoveredCardId
            ? sortedHand.find((c) => c.id === hoveredCardId) ?? null
            : isHoveringDiscard
              ? game.discardPile[game.discardPile.length - 1] ?? null
              : null
        }
        hoveredSource={
          hoveredCardId
            ? 'hand'
            : isHoveringDiscard && game.discardPile.length > 0
              ? 'discard'
              : null
        }
        selectedCards={selectedIds
          .map((id) => sortedHand.find((c) => c.id === id))
          .filter((c): c is CardInstance => Boolean(c))}
        selectionInfo={{
          canPlay: selectionInfo.canPlay,
          label: selectionInfo.label,
          hint: selectionInfo.hint,
        }}
        quickCatCombos={quickCatCombos}
        showEmojiPicker={showEmojiPicker}
        onToggleEmojiPicker={() => setShowEmojiPicker((v) => !v)}
        onSendEmoji={onSendEmoji}
        chatMessages={chatMessages}
        onSendChat={onSendChat}
        chatTagRef={chatTagRef}
        onClearSelection={() => setSelectedIds([])}
        onAttemptPlay={attemptPlay}
        onDrawCard={onDrawCard}
      />

      {/* === CENTERED FANNED HAND (XÒE QUẠT) — Transparent footer so Left/Right Arcade HUDs stay 100% crisp === */}
      <footer
        data-player-anchor={game.myPlayerId}
        className="relative z-[35] pointer-events-none pt-1 pb-1.5 px-3 sm:px-6"
      >
        {/* === FANNED OVERLAPPED HAND (60FPS ANALOG WAVE + VELOCITY + RIGHT PUSH-REVEAL) === */}
        <div className="relative mx-auto flex items-end justify-center pt-14 pb-2.5 px-2 min-h-[224px] overflow-visible">
          {sortedHand.length === 0 ? (
            <div className="text-sm font-bold text-amber-100/50 pb-12">
              Bạn không còn lá bài nào trên tay.
            </div>
          ) : (
            <div
              onMouseMove={handleHandMouseMove}
              onMouseLeave={() => {
                analogHoverRef.current = null;
                setHoveredCardId(null);
              }}
              style={
                handScale < 1
                  ? {
                      transform: `scale(${handScale})`,
                      transformOrigin: 'bottom center',
                    }
                  : undefined
              }
              className="pointer-events-auto inline-flex items-end justify-center pt-6 -mt-6 px-2"
            >
              {sortedHand.map((card, i) => {
                const isSelected = selectedIds.includes(card.id);
                const isHovered = !heldDrag && hoveredCardId === card.id;
                const isBeingHeld = Boolean(heldDrag?.ids.includes(card.id));
                const isReturning = returningFlights.some((f) => f.ids.includes(card.id));
                const isHiddenInSlot = isBeingHeld || isReturning;

                // Keep natural fan overlap while elevating the actively hovered card so it is 100% unobstructed
                const zIndex = isHovered ? 45 : 10 + i;

                return (
                  <div
                    key={card.id}
                    ref={(el) => {
                      cardSlotRefs.current[i] = el;
                    }}
                    style={{
                      marginLeft: i === 0 ? 0 : `${overlapPx}px`,
                      zIndex,
                    }}
                    className={[
                      'relative shrink-0 touch-none transition-opacity duration-100',
                      isHiddenInSlot ? 'opacity-0 pointer-events-none' : 'opacity-100',
                    ].join(' ')}
                  >
                    <div
                      ref={(el) => {
                        cardVisualRefs.current[i] = el;
                      }}
                      onPointerDown={(e) => handleCardPointerDown(e, card)}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        transformOrigin: 'bottom center',
                      }}
                      className={[
                        'relative will-change-transform meo-hand-card',
                        isSelected ? '-m-[3px]' : '',
                        card.id in newCardIds ? 'animate-new-card-3x' : '',
                      ].join(' ')}
                    >
                      {isSelected && !isHiddenInSlot && (
                        <div className="absolute -top-3.5 left-1 z-40 rounded bg-amber-400 text-black font-extrabold text-[10px] px-1.5 py-0.5 border border-black shadow">
                          #{selectedIds.indexOf(card.id) + 1}
                        </div>
                      )}
                      <PlayingCard
                        type={card.type}
                        size="md"
                        selected={isSelected && !isHiddenInSlot}
                        highlighted={isHovered}
                        locked={card.locked}
                        verticalSpine
                        className={
                          Boolean(me?.alive) && !card.locked
                            ? 'cursor-grab active:cursor-grabbing'
                            : 'cursor-pointer'
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </footer>

      {/* === COLLAPSIBLE LOG DRAWER === */}
      {showLog && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed top-12 right-3 z-40 w-80 max-h-[60vh] flex flex-col pixel-panel bg-[#171124]/95"
        >
          <div className="flex items-center justify-between px-3 py-2 border-b-2 border-black bg-black/30">
            <span className="text-xs font-pixel uppercase text-amber-300">
              Nhật ký ván đấu
            </span>
            <button onClick={() => setShowLog(false)} className="text-amber-100 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 text-[11px]">
            {[...game.logs].reverse().map((l) => (
              <div
                key={l.id}
                className={[
                  'px-2 py-1.5 leading-snug border border-black/40',
                  l.tone === 'danger'
                    ? 'bg-red-950/80 text-red-200'
                    : l.tone === 'nope'
                      ? 'bg-blue-950/80 text-blue-200'
                      : l.tone === 'success'
                        ? 'bg-emerald-950/80 text-emerald-200'
                        : l.tone === 'expansion'
                          ? 'bg-purple-950/75 text-purple-200'
                          : 'bg-white/5 text-amber-100/85',
                ].join(' ')}
              >
                {l.text}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === AFK BOT-TAKEOVER RESUME BANNER (Lets returning player reclaim control from Bot!) === */}
      {isMyBotTakeover && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[48] w-[92%] max-w-md cat-pixel-popover px-4 py-3.5 text-center"
        >
          <div className="cat-pixel-well px-3.5 py-3 flex flex-col items-center gap-2.5">
            <div className="inline-flex items-center gap-2 text-amber-300 font-display text-lg leading-tight">
              <span className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-amber-400 text-zinc-950 border-2 border-black shadow animate-pulse">
                <Bot className="w-4 h-4" />
              </span>
              <span>Bot đang chơi thay bạn!</span>
            </div>
            <p className="text-xs font-semibold text-amber-100/80 leading-snug">
              Hệ thống phát hiện bạn vừa rời máy nên đã tự động cho Bot chơi hộ để không làm gián đoạn ván đấu.
            </p>
            <button
              type="button"
              onClick={() => onSetAfk(false)}
              className="cat-pixel-btn inline-flex items-center justify-center gap-2 bg-emerald-400 px-6 py-2.5 text-sm font-black uppercase tracking-wide text-emerald-950 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Tiếp tục chơi
            </button>
          </div>
        </div>
      )}

      {/* === PRIVATE & INTERACTION MODALS === */}
      {!isMyBotTakeover && game.peekData && (
        <PeekModal
          title={game.peekData.title}
          cards={game.peekData.cards}
          onClose={onDismissPeek}
        />
      )}

      {!isMyBotTakeover &&
        game.interaction?.type === 'ALTER_FUTURE' &&
        game.interaction.playerId === game.myPlayerId && (
        <AlterFutureModal
          cards={game.interaction.cards}
          endsAt={game.interaction.endsAt}
          durationSeconds={game.interaction.durationSeconds}
          onConfirm={onAlterFutureConfirm}
        />
      )}

      {!isMyBotTakeover &&
        game.interaction?.type === 'DEFUSE_INSERT' &&
        game.interaction.playerId === game.myPlayerId && (
        <DefuseInsertModal
          deckSize={game.interaction.deckSize}
          endsAt={game.interaction.endsAt}
          durationSeconds={game.interaction.durationSeconds}
          onConfirm={onDefuseInsert}
        />
      )}

      {!isMyBotTakeover &&
        game.interaction?.type === 'DRAW_RANDOM' &&
        game.interaction.playerId === game.myPlayerId && (
        <DrawRandomModal
          deckSize={game.interaction.deckSize}
          onPick={onDrawRandomPick}
        />
      )}

      {!isMyBotTakeover &&
        game.interaction?.type === 'FAVOR_GIVE' &&
        game.interaction.playerId === game.myPlayerId && (
        <FavorGiveModal
          requesterName={game.interaction.requesterName}
          myHand={sortedHand}
          availableIds={game.interaction.availableCardIds}
          endsAt={game.interaction.endsAt}
          durationSeconds={game.interaction.durationSeconds}
          onGive={onFavorGive}
        />
      )}

      {!isMyBotTakeover &&
        game.interaction?.type === 'BARGAIN_PICK' &&
        game.interaction.playerId === game.myPlayerId && (
        <BargainPickModal
          myHand={sortedHand}
          drawnCards={game.interaction.drawnCards}
          endsAt={game.interaction.endsAt}
          durationSeconds={game.interaction.durationSeconds}
          onPick={onBargainPick}
        />
      )}

      {!isMyBotTakeover &&
        game.interaction?.type === 'BARGAIN_INSERT' &&
        game.interaction.playerId === game.myPlayerId && (
        <BargainInsertModal
          chosenCard={game.interaction.chosenCard}
          deckSize={game.interaction.deckSize}
          endsAt={game.interaction.endsAt}
          durationSeconds={game.interaction.durationSeconds}
          onConfirm={onBargainInsert}
        />
      )}

      {!isMyBotTakeover &&
        game.interaction?.type === 'DISCARD_PICK' &&
        game.interaction.playerId === game.myPlayerId && (
        <DiscardPickModal
          cards={game.interaction.discardCards}
          endsAt={game.interaction.endsAt}
          durationSeconds={game.interaction.durationSeconds}
          onPick={onDiscardPick}
        />
      )}

      {pendingCombo3Target && (
        <div onClick={(e) => e.stopPropagation()}>
          <GuessCardModal
            targetName={pendingCombo3Target.name}
            onPick={(guessType) => {
              onPlayCards(selectedIds, pendingCombo3Target.playerId, guessType);
              setPendingCombo3Target(null);
              setSelectedIds([]);
            }}
            onCancel={() => setPendingCombo3Target(null)}
          />
        </div>
      )}

      {showHistory && (
        <div onClick={(e) => e.stopPropagation()}>
          <DiscardHistoryModal game={game} onClose={() => setShowHistory(false)} />
        </div>
      )}

      {/* === WAITING FOR OTHER PLAYER INTERACTION === */}
      {game.interaction && game.interaction.playerId !== game.myPlayerId && (
        <div className="fixed bottom-56 left-1/2 -translate-x-1/2 z-30 pixel-panel bg-black/85 px-4 py-1.5 text-xs font-bold text-amber-200">
          ⏳ Đang chờ{' '}
          {game.players.find((p) => p.playerId === game.interaction!.playerId)?.name ?? 'người chơi'}{' '}
          lựa chọn...
        </div>
      )}

      {/* === VICTORY SCREEN === */}
      {game.status === 'FINISHED' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md pixel-panel bg-[#221433] p-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center bg-amber-400 border-2 border-black shadow-[4px_4px_0_#000]">
              <Trophy className="w-9 h-9 text-zinc-950" />
            </div>
            <div className="text-xs font-pixel uppercase text-amber-300">
              Trận đấu kết thúc
            </div>
            <h2 className="font-display text-2xl sm:text-3xl text-amber-100 mt-2">
              {game.winnerId === game.myPlayerId
                ? 'BẠN CHIẾN THẮNG!'
                : `${game.winnerName ?? 'Người chơi'} thắng!`}
            </h2>
            <p className="text-xs text-amber-100/75 mt-2 mb-6">
              Sống sót thành công qua mưa Mèo Nổ!
            </p>
            <div className="flex gap-3">
              <button
                onClick={onLeaveRoom}
                className="pixel-btn flex-1 bg-zinc-700 py-3 text-sm font-bold text-amber-100 cursor-pointer"
              >
                Về sảnh
              </button>
              {isHost && (
                <button
                  onClick={onRestartGame}
                  className="pixel-btn flex-[1.6] flex items-center justify-center gap-2 bg-amber-400 py-3 text-sm font-black text-zinc-950 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Chơi ván mới
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
