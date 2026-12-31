import type { CardType } from './cards';

export interface PlayerIdentity {
  playerId: string;
  name: string;
  avatarId: string;
}

export interface CardInstance {
  id: string;
  type: CardType;
  /** If true, card is locked by Annoy 1 / Annoy 2 until the owner draws a card. */
  locked?: boolean;
  /** For discard pile display: slight messy-yet-neat rotation angle in degrees. */
  angle?: number;
  offsetX?: number;
  offsetY?: number;
  /** When COPIES is played, stores the copied effective card type so players clearly see what it became. */
  copiedType?: CardType;
  playedByName?: string;
}

export interface PublicPlayer {
  playerId: string;
  name: string;
  avatarId: string;
  isBot: boolean;
  /** True when a human player is away/disconnected and Bot AI is temporarily playing for them. */
  botTakeover?: boolean;
  isHost: boolean;
  connected: boolean;
  alive: boolean;
  cardCount: number;
  /** Count & IDs of locked cards in this player's hand (without revealing card types!). */
  lockedCount: number;
  lockedCardIds: string[];
  /** Order seat index */
  seat: number;
}

export type ActionKind = 'CARD' | 'COMBO_2' | 'COMBO_3' | 'COMBO_5';

export interface PendingAction {
  id: string;
  actorId: string;
  actorName: string;
  kind: ActionKind;
  /** Original card type(s) played */
  cardTypes: CardType[];
  /** Effective action type (differs from cardTypes[0] when COPIES is used). */
  effectiveType: CardType;
  targetId?: string;
  targetName?: string;
  /** For combo 3 */
  guessType?: CardType;
  /** For Annoy 1 / Annoy 2: selected card IDs on target's hand (face-down IDs) */
  selectedTargetCardIds?: string[];
  /** Number of Nope cards stacked on top (odd = negated, even = proceeds). */
  nopeCount: number;
  lastNopeByName?: string;
  lastNopeById?: string;
  /** Server timestamp (ms) when the Nope/Counter reaction window actually starts counting (delayed for Legendary animations). */
  startsAt?: number;
  /** Server timestamp (ms) when the Nope/Counter window closes and action resolves. */
  endsAt: number;
  /** Player IDs who passed on Nope/Counter */
  passedPlayerIds: string[];
  /** Number of stacked attack turns carried by an ATTACK / COUNTER pending action. */
  attackTurns?: number;
  /** Tracks original attack info if this pending action is a COUNTER (so Noping Counter restores original attack). */
  counterOrigin?: {
    originalAttackerId: string;
    originalVictimId: string;
    attackTurns: number;
  };
}

/**
 * Supplemental Nope rule:
 * - Players CANNOT Nope their own active card when it is currently unblocked (even nopeCount: 0, 2, 4...).
 * - Players CANNOT double-Nope their own immediately preceding Nope.
 * - The original actor CAN counter-Nope (Yup) once someone else has Noped their action (odd nopeCount).
 */
export function canPlayerPlayNope(pending: PendingAction, playerId: string): boolean {
  if (pending.lastNopeById && pending.lastNopeById === playerId) {
    return false;
  }
  if (pending.nopeCount % 2 === 0 && pending.actorId === playerId) {
    return false;
  }
  return true;
}

/**
 * Counter reaction rule (5s window just like Nope):
 * - Only the targeted victim of an currently active (un-Noped) ATTACK or COUNTER can react with COUNTER.
 */
export function canPlayerPlayCounter(pending: PendingAction, playerId: string): boolean {
  if (pending.nopeCount % 2 === 1) return false;
  if (pending.effectiveType !== 'ATTACK' && pending.effectiveType !== 'COUNTER') return false;
  return pending.targetId === playerId && pending.actorId !== playerId;
}

export type InteractionPrompt =
  | {
      type: 'FAVOR_GIVE';
      playerId: string; // Victim who must pick a card to give
      requesterId: string;
      requesterName: string;
      availableCardIds: string[];
      endsAt: number; // Max 15s to choose a card before auto-giving
      durationSeconds: number;
    }
  | {
      type: 'BOMB_DEFUSE';
      playerId: string;
      endsAt: number; // 5s countdown before auto-defuse (AI defuses in 2s)
      durationSeconds: number;
    }
  | {
      type: 'DEFUSE_INSERT';
      playerId: string;
      deckSize: number; // Insert position from 0 (top) to deckSize (bottom)
      endsAt: number; // 15s countdown before auto-inserting at top (0)
      durationSeconds: number;
    }
  | {
      type: 'ALTER_FUTURE';
      playerId: string;
      cards: CardInstance[]; // Up to 5 top cards, index 0 = top
      endsAt: number; // Max 15s to finish reordering
      durationSeconds: number;
    }
  | {
      type: 'DRAW_RANDOM';
      playerId: string;
      deckSize: number; // Choose 0..deckSize-1 (0 = top)
    }
  | {
      type: 'BARGAIN_PICK';
      playerId: string;
      /** The 1-2 newly drawn cards (only populated for the acting player; empty for others) */
      drawnCards: CardInstance[];
      endsAt: number; // Max 8s to choose 1 card from entire hand + drawnCards
      durationSeconds: number;
    }
  | {
      type: 'BARGAIN_INSERT';
      playerId: string;
      /** The chosen card to slip secretly back into the deck (hidden from other players) */
      chosenCard?: CardInstance;
      deckSize: number; // Insert position from 0 (top) to deckSize (bottom)
      endsAt: number; // Max 15s before auto-inserting at top (0)
      durationSeconds: number;
    }
  | {
      type: 'DISCARD_PICK';
      playerId: string;
      discardCards: CardInstance[];
      endsAt: number; // Max 20s to choose a card from discard pile
      durationSeconds: number;
    };

export interface PeekModalData {
  title: string;
  cards: CardInstance[];
  openedAt: number;
}

export type ArrowIconKind =
  | 'attack'
  | 'counter'
  | 'steal'
  | 'favor'
  | 'annoy'
  | 'nope'
  | 'future'
  | 'alter'
  | 'shuffle'
  | 'draw'
  | 'bargain'
  | 'super_cat'
  | 'target';

export interface TargetArrowEvent {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  color: string;
  iconKind?: ArrowIconKind;
  createdAt: number;
}

export interface CardAnimEvent {
  id: string;
  kind:
    | 'PLAY'
    | 'DRAW'
    | 'INSERT_BOMB'
    | 'RETURN_CARD'
    | 'SWORD_STRIKE'
    | 'EXPLOSION'
    | 'SHUFFLE_DECK'
    | 'TRANSFER';
  playerId: string;
  playerName?: string;
  targetId?: string;
  isCounter?: boolean;
  cardTypes?: CardType[];
  copiedType?: CardType;
  count: number;
  timestamp: number;
}

export interface EmojiEvent {
  id: string;
  playerId: string;
  playerName: string;
  emoji: string;
  label: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  avatarId: string;
  text: string;
  timestamp: number;
}

export interface GameLogEntry {
  id: string;
  text: string;
  tone: 'info' | 'action' | 'danger' | 'nope' | 'success' | 'expansion';
  timestamp: number;
}

export type RoomStatus = 'LOBBY' | 'PLAYING' | 'FINISHED';

export interface GameView {
  roomCode: string;
  /** Unique ID per started match so clients cleanly reset all visual/animation state on new game */
  matchId: string;
  status: RoomStatus;
  hostId: string;
  players: PublicPlayer[];
  myPlayerId: string;
  myHand: CardInstance[];
  deckCount: number;
  discardPile: CardInstance[]; // Recent up to 30 cards, last = top card
  currentTurnPlayerId: string | null;
  turnsRemaining: number;
  /** Current turn order direction: 1 = clockwise, -1 = counter-clockwise */
  direction: 1 | -1;
  /** Server timestamp (ms) when current turn auto-draws if player hasn't acted */
  turnEndsAt: number | null;
  turnDurationSeconds: number;
  lastAttackerId: string | null;
  lastAttackerName: string | null;
  pendingAction: PendingAction | null;
  interaction: InteractionPrompt | null;
  peekData: PeekModalData | null;
  activeArrow: TargetArrowEvent | null;
  logs: GameLogEntry[];
  chatMessages: ChatMessage[];
  winnerId: string | null;
  winnerName: string | null;
  serverTime: number;
  /** Latest top discard effective card type for quick Copies validation */
  copyableCardType: CardType | null;
  settings: RoomSettings;
}

export interface RoomSettings {
  maxPlayers: number;
  nopeWindowSeconds: number;
  turnTimeSeconds: number;
  includeExpansion: boolean;
}

export interface PlayCardsPayload {
  cardIds: string[];
  targetId?: string;
  guessType?: CardType;
  selectedTargetCardIds?: string[];
}

export interface ClientToServerEvents {
  'room:create': (
    payload: { identity: PlayerIdentity; settings?: Partial<RoomSettings> },
    cb: (res: { ok: boolean; roomCode?: string; error?: string }) => void
  ) => void;
  'room:join': (
    payload: { roomCode: string; identity: PlayerIdentity },
    cb: (res: { ok: boolean; roomCode?: string; error?: string }) => void
  ) => void;
  'room:rejoin': (
    payload: { roomCode: string; identity: PlayerIdentity },
    cb: (res: { ok: boolean; roomCode?: string; error?: string }) => void
  ) => void;
  'room:leave': (cb?: () => void) => void;
  'room:addBot': (cb: (res: { ok: boolean; error?: string }) => void) => void;
  'room:removeBot': (botId: string, cb: (res: { ok: boolean; error?: string }) => void) => void;
  'room:updateSettings': (settings: Partial<RoomSettings>) => void;
  'room:updateIdentity': (identity: PlayerIdentity) => void;
  'game:start': (cb: (res: { ok: boolean; error?: string }) => void) => void;
  'game:restart': (cb: (res: { ok: boolean; error?: string }) => void) => void;
  'game:playCards': (
    payload: PlayCardsPayload,
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:drawCard': (cb: (res: { ok: boolean; error?: string }) => void) => void;
  'game:nope': (cb: (res: { ok: boolean; error?: string }) => void) => void;
  'game:counter': (cb: (res: { ok: boolean; error?: string }) => void) => void;
  'game:passNope': () => void;
  'game:favorGive': (
    cardId: string,
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:useDefuse': (
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:defuseInsert': (
    position: number,
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:alterFutureConfirm': (
    orderedCardIds: string[],
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:drawRandomPick': (
    position: number,
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:bargainPick': (
    cardId: string,
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:bargainInsert': (
    position: number,
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:discardPick': (
    cardId: string,
    cb: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:dismissPeek': () => void;
  'game:hoverTarget': (payload: { targetId: string | null; label?: string }) => void;
  'game:emoji': (emoji: string) => void;
  'game:chat': (
    text: string,
    cb?: (res: { ok: boolean; error?: string }) => void
  ) => void;
  'game:setAfk': (
    afk: boolean,
    cb?: (res: { ok: boolean; error?: string }) => void
  ) => void;
}

export interface ServerToClientEvents {
  'game:state': (state: GameView) => void;
  'game:error': (message: string) => void;
  'game:sfx': (sfx: SfxEvent, intensity?: number) => void;
  'game:anim': (anim: CardAnimEvent) => void;
  'game:emoji': (event: EmojiEvent) => void;
  'game:chat': (message: ChatMessage) => void;
}

export type SfxEvent =
  | 'card_play'
  | 'card_draw'
  | 'shuffle'
  | 'nope'
  | 'explode'
  | 'defuse'
  | 'lock'
  | 'annoy'
  | 'attack'
  | 'counter'
  | 'skip'
  | 'favor'
  | 'see_future'
  | 'alter_future'
  | 'copies'
  | 'bargain'
  | 'super_cat'
  | 'future'
  | 'win'
  | 'turn'
  | 'steal'
  | 'error'
  | 'timeout'
  | 'bomb_drawn'
  | 'emoji'
  | 'chat';
