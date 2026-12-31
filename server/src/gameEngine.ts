import crypto from 'node:crypto';
import {
  CARD_DEFINITIONS,
  EMOJI_REACTIONS,
  EXPANSION_CARD_TYPES,
  NON_COPYABLE_TYPES,
  type ArrowIconKind,
  type CardAnimEvent,
  type CardInstance,
  type CardType,
  type ChatMessage,
  type EmojiEvent,
  type GameLogEntry,
  type GameView,
  type InteractionPrompt,
  type PeekModalData,
  type PendingAction,
  type PlayCardsPayload,
  type PlayerIdentity,
  type PublicPlayer,
  type RoomSettings,
  type RoomStatus,
  type SfxEvent,
  type TargetArrowEvent,
  canPlayerPlayCounter,
  canPlayerPlayNope,
  getCardDef,
  getDeckCountForPlayers,
  isCatCard,
  sortHandCards,
} from '@meo-no/shared';

export interface InternalPlayer {
  playerId: string;
  name: string;
  avatarId: string;
  isBot: boolean;
  botTakeover: boolean;
  connected: boolean;
  socketId: string | null;
  alive: boolean;
  hand: CardInstance[];
  seat: number;
  peekData: PeekModalData | null;
}

const BOT_NAMES = [
  'Mèo Mướp AI',
  'Mèo Mun AI',
  'Mèo Tam Thể AI',
  'Mèo Béo AI',
];

const BOT_AVATARS = ['cat-black', 'cat-grin', 'cat-smirk', 'cat-ninja'];

function uid(prefix = 'id'): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function shuffleInPlace<T>(arr: T[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}

function makeCard(type: CardType, extra?: Partial<CardInstance>): CardInstance {
  return {
    id: uid('c'),
    type,
    ...extra,
  };
}

function randomDiscardTransform(): { angle: number; offsetX: number; offsetY: number } {
  const angle = Math.round((Math.random() * 24 - 12) * 10) / 10;
  const offsetX = Math.round((Math.random() * 24 - 12) * 10) / 10;
  const offsetY = Math.round((Math.random() * 18 - 9) * 10) / 10;
  return { angle, offsetX, offsetY };
}

export interface EngineCallbacks {
  onStateChange: (roomCode: string) => void;
  onSfx: (roomCode: string, sfx: SfxEvent, targetPlayerId?: string, intensity?: number) => void;
  onAnim: (roomCode: string, anim: CardAnimEvent) => void;
  onEmoji?: (roomCode: string, event: EmojiEvent) => void;
  onChat?: (roomCode: string, message: ChatMessage) => void;
  onScheduleBot: (roomCode: string) => void;
}

export class MeoNoRoom {
  public readonly roomCode: string;
  public matchId = uid('m');
  public status: RoomStatus = 'LOBBY';
  public hostId: string;
  public players: InternalPlayer[] = [];
  public deck: CardInstance[] = []; // index 0 = TOP, last index = BOTTOM
  public discardPile: CardInstance[] = [];
  public currentTurnPlayerId: string | null = null;
  public turnsRemaining = 1;
  public direction: 1 | -1 = 1; // 1 = clockwise, -1 = counter-clockwise
  public turnEndsAt: number | null = null;
  public lastAttackerId: string | null = null;
  public pendingAction: PendingAction | null = null;
  public interaction: InteractionPrompt | null = null;
  public activeArrow: TargetArrowEvent | null = null;
  public logs: GameLogEntry[] = [];
  public chatMessages: ChatMessage[] = [];
  public winnerId: string | null = null;
  public settings: RoomSettings = {
    maxPlayers: 5,
    nopeWindowSeconds: 5,
    turnTimeSeconds: 25,
    includeExpansion: true,
  };
  public lastActivityAt = Date.now();

  /** Memory map for Bot AI (known top cards) */
  public botKnownTopCards: Map<string, CardType[]> = new Map();

  /** Tracks IDs of cards just played in COMBO_5 so they cannot be picked back immediately */
  private combo5ExcludedIds = new Set<string>();
  /** Remembers previous match's starting player to prevent the same player going first back-to-back */
  private lastStarterId: string | null = null;
  /** Per-player emoji & chat cooldown timestamps (ms) to prevent spam */
  private emojiCooldowns = new Map<string, number>();
  private chatCooldowns = new Map<string, number>();

  private nopeTimer: NodeJS.Timeout | null = null;
  private arrowTimer: NodeJS.Timeout | null = null;
  private turnTimer: NodeJS.Timeout | null = null;
  private interactionTimer: NodeJS.Timeout | null = null;
  private disconnectTakeoverTimers = new Map<string, NodeJS.Timeout>();
  private callbacks: EngineCallbacks;

  constructor(
    roomCode: string,
    host: PlayerIdentity,
    socketId: string,
    callbacks: EngineCallbacks,
    settings?: Partial<RoomSettings>
  ) {
    this.roomCode = roomCode;
    this.hostId = host.playerId;
    this.callbacks = callbacks;
    if (settings) {
      this.applySettings(settings);
    }
    this.players.push({
      playerId: host.playerId,
      name: host.name,
      avatarId: host.avatarId,
      isBot: false,
      botTakeover: false,
      connected: true,
      socketId,
      alive: true,
      hand: [],
      seat: 0,
      peekData: null,
    });
    this.addLog(`${host.name} đã tạo phòng ${roomCode}.`, 'info');
  }

  public dispose(): void {
    this.clearNopeTimer();
    this.clearArrowTimer();
    this.clearTurnTimer();
    this.clearInteractionTimer();
    for (const t of this.disconnectTakeoverTimers.values()) {
      clearTimeout(t);
    }
    this.disconnectTakeoverTimers.clear();
  }

  /** True when a player is either a permanent Bot OR a human temporarily replaced by Bot due to AFK/disconnect. */
  public isBotControlled(player: InternalPlayer | undefined): boolean {
    return Boolean(player && (player.isBot || player.botTakeover));
  }

  private clearDisconnectTakeoverTimer(playerId: string): void {
    const t = this.disconnectTakeoverTimers.get(playerId);
    if (t) {
      clearTimeout(t);
      this.disconnectTakeoverTimers.delete(playerId);
    }
  }

  /**
   * Switches a human player into or out of temporary Bot AI takeover mode when away/returning.
   */
  public setPlayerAfk(
    playerId: string,
    afk: boolean,
    reason?: string
  ): { ok: boolean; error?: string } {
    const player = this.getPlayer(playerId);
    if (!player || player.isBot) {
      return { ok: false, error: 'Người chơi không hợp lệ!' };
    }
    if (this.status !== 'PLAYING' || !player.alive) {
      player.botTakeover = false;
      this.clearDisconnectTakeoverTimer(playerId);
      return { ok: true };
    }

    this.clearDisconnectTakeoverTimer(playerId);

    if (afk) {
      if (player.botTakeover) return { ok: true };
      player.botTakeover = true;
      player.peekData = null;
      this.addLog(
        `🤖 ${player.name} tạm rời máy${reason ? ` (${reason})` : ''} — Bot đã tự động vào chơi thay!`,
        'info'
      );

      // If they are currently in BOMB_DEFUSE, speed up defuse to 1.5s for Bot takeover
      if (
        this.interaction &&
        this.interaction.type === 'BOMB_DEFUSE' &&
        this.interaction.playerId === player.playerId
      ) {
        this.clearInteractionTimer();
        this.interactionTimer = setTimeout(() => {
          this.useDefuse(player.playerId, true);
        }, 1500);
      }

      this.emitState();
      return { ok: true };
    }

    // Returning human clicks "Tiếp tục chơi"
    if (!player.botTakeover) return { ok: true };
    player.botTakeover = false;
    this.addLog(`🙋 ${player.name} đã quay lại và tiếp tục chơi thay Bot!`, 'success');

    if (this.currentTurnPlayerId === player.playerId && !this.isBusy() && !this.turnTimer) {
      this.resetTurnTimer();
    }
    this.emitState();
    return { ok: true };
  }

  private clearInteractionTimer(): void {
    if (this.interactionTimer) {
      clearTimeout(this.interactionTimer);
      this.interactionTimer = null;
    }
  }

  private clearNopeTimer(): void {
    if (this.nopeTimer) {
      clearTimeout(this.nopeTimer);
      this.nopeTimer = null;
    }
  }

  private clearArrowTimer(): void {
    if (this.arrowTimer) {
      clearTimeout(this.arrowTimer);
      this.arrowTimer = null;
    }
  }

  private clearTurnTimer(): void {
    if (this.turnTimer) {
      clearTimeout(this.turnTimer);
      this.turnTimer = null;
    }
    this.turnEndsAt = null;
  }

  /**
   * Starts or resets the active turn countdown timer.
   * Pauses automatically while a Nope window or modal interaction is open.
   */
  public resetTurnTimer(): void {
    this.clearTurnTimer();
    if (this.status !== 'PLAYING' || !this.currentTurnPlayerId || this.isBusy()) {
      return;
    }
    const ms = Math.max(5, this.settings.turnTimeSeconds) * 1000;
    this.turnEndsAt = Date.now() + ms;
    this.turnTimer = setTimeout(() => {
      this.handleTurnTimeout();
    }, ms);
  }

  private handleTurnTimeout(): void {
    this.clearTurnTimer();
    if (this.status !== 'PLAYING' || this.isBusy() || !this.currentTurnPlayerId) {
      return;
    }
    const player = this.getPlayer(this.currentTurnPlayerId);
    if (!player || !player.alive) return;

    if (this.deck.length === 0) {
      const next = this.getNextLivingPlayer(player.playerId);
      this.currentTurnPlayerId = next?.playerId ?? null;
      this.turnsRemaining = 1;
      this.lastAttackerId = null;
      this.resetTurnTimer();
      this.emitState();
      return;
    }

    // Auto-enable Bot takeover when a human player times out their turn (AFK detection!)
    if (!player.isBot && !player.botTakeover) {
      player.botTakeover = true;
      this.addLog(
        `🤖 ${player.name} hết giờ (rời máy) — Bot sẽ tạm chơi thay cho tới khi quay lại!`,
        'info'
      );
    }

    this.addLog(`⏰ Hết giờ! ${player.name} tự động bốc 1 lá.`, 'danger');
    this.emitSfx('timeout');
    this.performDraw(player, 0, 'do hết thời gian');
  }

  private touch(): void {
    this.lastActivityAt = Date.now();
  }

  private emitState(): void {
    this.touch();
    this.callbacks.onStateChange(this.roomCode);
    if (this.status === 'PLAYING') {
      this.callbacks.onScheduleBot(this.roomCode);
    }
  }

  private emitSfx(sfx: SfxEvent, targetPlayerId?: string, intensity?: number): void {
    this.callbacks.onSfx(this.roomCode, sfx, targetPlayerId, intensity);
  }

  private emitAnim(anim: Omit<CardAnimEvent, 'id' | 'timestamp'>): void {
    this.callbacks.onAnim(this.roomCode, {
      ...anim,
      id: uid('anim'),
      timestamp: Date.now(),
    });
  }

  private addLog(text: string, tone: GameLogEntry['tone'] = 'info'): void {
    this.logs.push({
      id: uid('log'),
      text,
      tone,
      timestamp: Date.now(),
    });
    if (this.logs.length > 40) {
      this.logs = this.logs.slice(-40);
    }
  }

  private showArrow(
    fromId: string,
    toId: string,
    label: string,
    color: string,
    durationMs = 2600,
    iconKind?: ArrowIconKind
  ): void {
    this.clearArrowTimer();
    this.activeArrow = {
      id: uid('arr'),
      fromId,
      toId,
      label,
      color,
      iconKind,
      createdAt: Date.now(),
    };
    this.arrowTimer = setTimeout(() => {
      this.activeArrow = null;
      this.callbacks.onStateChange(this.roomCode);
    }, durationMs);
  }

  public getPlayer(playerId: string | null | undefined): InternalPlayer | undefined {
    if (!playerId) return undefined;
    return this.players.find((p) => p.playerId === playerId);
  }

  public getLivingPlayers(): InternalPlayer[] {
    return this.players.filter((p) => p.alive);
  }

  private getNextLivingPlayer(fromPlayerId: string): InternalPlayer | null {
    const len = this.players.length;
    const idx = this.players.findIndex((p) => p.playerId === fromPlayerId);
    if (idx === -1 || len === 0) return null;
    for (let step = 1; step <= len; step++) {
      const nextIdx = (idx + step * this.direction + len * 2) % len;
      const candidate = this.players[nextIdx];
      if (candidate.alive) return candidate;
    }
    return null;
  }

  public sendEmoji(playerId: string, rawEmoji: string): boolean {
    const player = this.getPlayer(playerId);
    if (!player) return false;
    const match = EMOJI_REACTIONS.find((r) => r.emoji === rawEmoji);
    if (!match) return false;

    const now = Date.now();
    const last = this.emojiCooldowns.get(playerId) ?? 0;
    if (now - last < 750) return false;
    this.emojiCooldowns.set(playerId, now);

    const ev: EmojiEvent = {
      id: uid('emo'),
      playerId: player.playerId,
      playerName: player.name,
      emoji: match.emoji,
      label: match.label,
      timestamp: now,
    };
    this.callbacks.onEmoji?.(this.roomCode, ev);
    this.emitSfx('emoji');
    return true;
  }

  public sendChat(playerId: string, rawText: string): { ok: boolean; error?: string } {
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, error: 'Bạn không có trong phòng này!' };
    if (typeof rawText !== 'string') return { ok: false, error: 'Tin nhắn không hợp lệ!' };

    const cleaned = rawText
      .replace(/[\u0000-\u001f\u007f<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
    if (!cleaned) return { ok: false, error: 'Vui lòng nhập nội dung tin nhắn!' };

    const now = Date.now();
    const last = this.chatCooldowns.get(playerId) ?? 0;
    if (now - last < 500) {
      return { ok: false, error: 'Bạn đang gửi tin hơi nhanh, chờ chút nhé!' };
    }
    this.chatCooldowns.set(playerId, now);
    this.touch();

    const msg: ChatMessage = {
      id: uid('chat'),
      playerId: player.playerId,
      playerName: player.name,
      avatarId: player.avatarId,
      text: cleaned,
      timestamp: now,
    };
    this.chatMessages.push(msg);
    if (this.chatMessages.length > 50) {
      this.chatMessages = this.chatMessages.slice(-50);
    }

    this.callbacks.onChat?.(this.roomCode, msg);
    this.emitSfx('chat');
    return { ok: true };
  }

  public applySettings(partial: Partial<RoomSettings>): void {
    if (typeof partial.maxPlayers === 'number') {
      this.settings.maxPlayers = Math.min(5, Math.max(2, Math.floor(partial.maxPlayers)));
    }
    if (typeof partial.nopeWindowSeconds === 'number') {
      this.settings.nopeWindowSeconds = Math.min(10, Math.max(3, Math.floor(partial.nopeWindowSeconds)));
    }
    if (typeof partial.turnTimeSeconds === 'number') {
      this.settings.turnTimeSeconds = Math.min(60, Math.max(10, Math.floor(partial.turnTimeSeconds)));
    }
    if (typeof partial.includeExpansion === 'boolean') {
      this.settings.includeExpansion = partial.includeExpansion;
    }
  }

  public addOrReconnectPlayer(identity: PlayerIdentity, socketId: string): { ok: boolean; error?: string } {
    const existing = this.getPlayer(identity.playerId);
    if (existing) {
      this.clearDisconnectTakeoverTimer(existing.playerId);
      existing.connected = true;
      existing.socketId = socketId;
      existing.name = identity.name;
      existing.avatarId = identity.avatarId;
      this.addLog(`${existing.name} đã kết nối lại.`, 'info');
      this.emitState();
      return { ok: true };
    }

    if (this.status !== 'LOBBY') {
      return { ok: false, error: 'Trận đấu đã bắt đầu, không thể tham gia giữa chừng!' };
    }
    if (this.players.length >= this.settings.maxPlayers) {
      return { ok: false, error: `Phòng đã đầy (tối đa ${this.settings.maxPlayers} người chơi)!` };
    }

    this.players.push({
      playerId: identity.playerId,
      name: identity.name,
      avatarId: identity.avatarId,
      isBot: false,
      botTakeover: false,
      connected: true,
      socketId,
      alive: true,
      hand: [],
      seat: this.players.length,
      peekData: null,
    });
    this.addLog(`${identity.name} đã vào phòng.`, 'info');
    this.emitState();
    return { ok: true };
  }

  public updateIdentity(identity: PlayerIdentity): void {
    const player = this.getPlayer(identity.playerId);
    if (!player) return;
    player.name = identity.name;
    player.avatarId = identity.avatarId;
    this.emitState();
  }

  public handleDisconnect(socketId: string): void {
    const player = this.players.find((p) => p.socketId === socketId);
    if (!player) return;
    player.connected = false;
    player.socketId = null;
    this.addLog(`${player.name} tạm mất kết nối.`, 'info');

    // If disconnected mid-match, gracefully hand control to Bot after a 6s reconnect grace period
    if (this.status === 'PLAYING' && !player.isBot && player.alive && !player.botTakeover) {
      this.clearDisconnectTakeoverTimer(player.playerId);
      const tid = setTimeout(() => {
        this.disconnectTakeoverTimers.delete(player.playerId);
        const latest = this.getPlayer(player.playerId);
        if (latest && !latest.connected && latest.alive && this.status === 'PLAYING') {
          this.setPlayerAfk(latest.playerId, true, 'mất kết nối');
        }
      }, 6000);
      this.disconnectTakeoverTimers.set(player.playerId, tid);
    }

    this.emitState();
  }

  public leavePlayer(playerId: string): boolean {
    const idx = this.players.findIndex((p) => p.playerId === playerId);
    if (idx === -1) return false;
    const removed = this.players[idx];

    if (this.status === 'LOBBY') {
      this.players.splice(idx, 1);
      this.players.forEach((p, i) => {
        p.seat = i;
      });
      if (this.hostId === playerId) {
        const nextHuman = this.players.find((p) => !p.isBot) ?? this.players[0];
        this.hostId = nextHuman?.playerId ?? '';
      }
      this.addLog(`${removed.name} đã rời phòng.`, 'info');
    } else {
      removed.connected = false;
      removed.socketId = null;
      if (this.status === 'PLAYING' && removed.alive) {
        removed.alive = false;
        this.addLog(`${removed.name} đã rời trận và bị loại.`, 'danger');
        if (this.interaction?.playerId === removed.playerId) {
          this.clearInteractionTimer();
          this.interaction = null;
        }
        if (this.currentTurnPlayerId === removed.playerId) {
          const next = this.getNextLivingPlayer(removed.playerId);
          this.currentTurnPlayerId = next?.playerId ?? null;
          this.turnsRemaining = 1;
          this.lastAttackerId = null;
        }
        if (!this.checkWinner()) {
          this.resetTurnTimer();
        }
      }
      if (this.hostId === playerId) {
        const nextHuman = this.players.find((p) => !p.isBot && p.connected);
        if (nextHuman) this.hostId = nextHuman.playerId;
      }
    }

    const anyConnectedHuman = this.players.some((p) => !p.isBot && p.connected);
    this.emitState();
    return !anyConnectedHuman && this.players.every((p) => p.isBot || !p.connected);
  }

  public addBot(requesterId: string): { ok: boolean; error?: string } {
    if (requesterId !== this.hostId) return { ok: false, error: 'Chỉ chủ phòng mới thêm được Bot!' };
    if (this.status !== 'LOBBY') return { ok: false, error: 'Chỉ thêm Bot được khi ở phòng chờ!' };
    if (this.players.length >= this.settings.maxPlayers) {
      return { ok: false, error: `Phòng đã đủ ${this.settings.maxPlayers} người chơi!` };
    }

    const usedNames = new Set(this.players.map((p) => p.name));
    let botName = BOT_NAMES.find((n) => !usedNames.has(n));
    if (!botName) {
      botName = `Mèo Bot ${this.players.length}`;
    }
    const avatarId = BOT_AVATARS[this.players.length % BOT_AVATARS.length];
    const botId = `bot_${crypto.randomBytes(4).toString('hex')}`;

    this.players.push({
      playerId: botId,
      name: botName,
      avatarId,
      isBot: true,
      botTakeover: false,
      connected: true,
      socketId: null,
      alive: true,
      hand: [],
      seat: this.players.length,
      peekData: null,
    });
    this.addLog(`Đã thêm ${botName} vào bàn chơi.`, 'info');
    this.emitState();
    return { ok: true };
  }

  public removeBot(requesterId: string, botId: string): { ok: boolean; error?: string } {
    if (requesterId !== this.hostId) return { ok: false, error: 'Chỉ chủ phòng mới xóa được Bot!' };
    if (this.status !== 'LOBBY') return { ok: false, error: 'Không thể xóa Bot giữa trận!' };
    const idx = this.players.findIndex((p) => p.playerId === botId && p.isBot);
    if (idx === -1) return { ok: false, error: 'Không tìm thấy Bot này!' };
    const [removed] = this.players.splice(idx, 1);
    this.players.forEach((p, i) => {
      p.seat = i;
    });
    this.addLog(`Đã xóa ${removed.name} khỏi phòng.`, 'info');
    this.emitState();
    return { ok: true };
  }

  public startGame(requesterId: string): { ok: boolean; error?: string } {
    if (requesterId !== this.hostId) return { ok: false, error: 'Chỉ chủ phòng mới được bắt đầu!' };
    if (this.players.length < 2) {
      return { ok: false, error: 'Cần tối thiểu 2 người chơi (hoặc thêm Bot AI) để bắt đầu!' };
    }

    this.clearNopeTimer();
    this.clearArrowTimer();
    this.clearTurnTimer();
    this.clearInteractionTimer();
    for (const t of this.disconnectTakeoverTimers.values()) {
      clearTimeout(t);
    }
    this.disconnectTakeoverTimers.clear();
    this.matchId = uid('m');
    this.pendingAction = null;
    this.interaction = null;
    this.activeArrow = null;
    this.winnerId = null;
    this.lastAttackerId = null;
    this.turnsRemaining = 1;
    this.direction = 1;
    this.discardPile = [];
    this.logs = [];
    this.botKnownTopCards.clear();
    this.combo5ExcludedIds.clear();

    const playerCount = this.players.length;
    const drawPool: CardInstance[] = [];
    const allTypes = Object.keys(CARD_DEFINITIONS) as CardType[];
    for (const type of allTypes) {
      if (type === 'EXPLODING_KITTEN' || type === 'DEFUSE') continue;
      if (!this.settings.includeExpansion && EXPANSION_CARD_TYPES.includes(type)) continue;
      const count = getDeckCountForPlayers(type, playerCount);
      for (let i = 0; i < count; i++) {
        drawPool.push(makeCard(type));
      }
    }
    shuffleInPlace(drawPool);

    for (let i = 0; i < playerCount; i++) {
      const p = this.players[i];
      p.alive = true;
      p.botTakeover = false;
      p.seat = i;
      p.peekData = null;
      p.hand = [makeCard('DEFUSE')];
      for (let c = 0; c < 7; c++) {
        const dealt = drawPool.shift();
        if (dealt) p.hand.push(dealt);
      }
      p.hand = sortHandCards(p.hand);
    }

    // Total DEFUSE cards (including 1 in each player's starting hand) = N + 2 -> 2 extra in deck
    const totalDefuse = getDeckCountForPlayers('DEFUSE', playerCount);
    const extraDefuseCount = Math.max(0, totalDefuse - playerCount);
    for (let i = 0; i < extraDefuseCount; i++) {
      drawPool.push(makeCard('DEFUSE'));
    }

    const kittenCount = getDeckCountForPlayers('EXPLODING_KITTEN', playerCount);
    for (let i = 0; i < kittenCount; i++) {
      drawPool.push(makeCard('EXPLODING_KITTEN'));
    }

    shuffleInPlace(drawPool);
    this.deck = drawPool;

    // Fair cryptographic random starting player (avoids repeating the exact same starter back-to-back)
    const eligibleStarters =
      this.lastStarterId && playerCount >= 2
        ? this.players.filter((p) => p.playerId !== this.lastStarterId)
        : this.players;
    const starterPool = eligibleStarters.length > 0 ? eligibleStarters : this.players;
    const starter = starterPool[crypto.randomInt(0, starterPool.length)];
    this.lastStarterId = starter.playerId;
    this.currentTurnPlayerId = starter.playerId;
    this.status = 'PLAYING';
    this.resetTurnTimer();

    this.addLog(
      `Trận đấu bắt đầu! Bộ bài có ${this.deck.length} lá (${kittenCount} Mèo Nổ, ${totalDefuse} Gỡ Bom${this.settings.includeExpansion ? ' + Bộ mở rộng' : ''}).`,
      'success'
    );
    this.addLog(`🎲 Bốc thăm ngẫu nhiên: ${starter.name} đi lượt đầu tiên!`, 'info');
    this.emitSfx('shuffle');
    if (!starter.isBot) {
      this.emitSfx('turn', starter.playerId);
    }
    this.emitState();
    return { ok: true };
  }

  public getCopyableTopType(): CardType | null {
    if (this.discardPile.length === 0) return null;
    const top = this.discardPile[this.discardPile.length - 1];
    const effective = top.copiedType ?? top.type;
    if (NON_COPYABLE_TYPES.includes(effective)) return null;
    if (isCatCard(effective)) return null;
    return effective;
  }

  private isBusy(): boolean {
    return this.pendingAction !== null || this.interaction !== null;
  }

  private unlockAllCards(player: InternalPlayer): void {
    let unlocked = 0;
    for (const card of player.hand) {
      if (card.locked) {
        card.locked = false;
        unlocked++;
      }
    }
    if (unlocked > 0) {
      this.addLog(`Đã gỡ khóa ${unlocked} lá bài bị Lock trên tay ${player.name}.`, 'info');
    }
  }

  private discardCard(card: CardInstance, playedByName: string, copiedType?: CardType): void {
    const tr = randomDiscardTransform();
    card.locked = false;
    card.angle = tr.angle;
    card.offsetX = tr.offsetX;
    card.offsetY = tr.offsetY;
    card.playedByName = playedByName;
    if (copiedType) {
      card.copiedType = copiedType;
    } else {
      delete card.copiedType;
    }
    this.discardPile.push(card);
    if (this.discardPile.length > 60) {
      this.discardPile = this.discardPile.slice(-60);
    }
  }

  private removeCardsFromHand(player: InternalPlayer, cardIds: string[]): CardInstance[] {
    const idSet = new Set(cardIds);
    const removed: CardInstance[] = [];
    player.hand = player.hand.filter((c) => {
      if (idSet.has(c.id)) {
        removed.push(c);
        return false;
      }
      return true;
    });
    return removed;
  }

  private clearBotMemory(): void {
    this.botKnownTopCards.clear();
  }

  /**
   * Maps any played action/card to its immediate bespoke sound effect,
   * played the moment the card hits the table (before the 5s Nope window).
   */
  private getImmediateActionSfx(kind: PendingAction['kind'], effectiveType: CardType): SfxEvent {
    if (kind === 'COMBO_2' || kind === 'COMBO_3') return 'steal';
    if (kind === 'COMBO_5') return 'card_play';
    switch (effectiveType) {
      case 'ATTACK':
      case 'SELF_ATTACK':
        return 'attack';
      case 'COUNTER':
        return 'counter';
      case 'SKIP':
      case 'REVERSE':
        return 'skip';
      case 'SHUFFLE':
        return 'shuffle';
      case 'SEE_FUTURE':
      case 'SHORT_FUTURE':
        return 'see_future';
      case 'ALTER_FUTURE':
        return 'alter_future';
      case 'BARGAIN':
        return 'bargain';
      case 'SUPER_CAT':
        return 'super_cat';
      case 'STEAL':
        return 'steal';
      case 'FAVOR':
        return 'favor';
      case 'ANNOY_1':
      case 'ANNOY_2':
        return 'annoy';
      default:
        return 'card_play';
    }
  }

  public playCards(playerId: string, payload: PlayCardsPayload): { ok: boolean; error?: string } {
    if (this.status !== 'PLAYING') return { ok: false, error: 'Trận đấu chưa bắt đầu!' };
    const actor = this.getPlayer(playerId);
    if (!actor || !actor.alive) return { ok: false, error: 'Bạn không thể hành động!' };
    if (this.isBusy()) return { ok: false, error: 'Đang chờ xử lý hiệu ứng hiện tại!' };
    if (this.currentTurnPlayerId !== playerId) return { ok: false, error: 'Chưa tới lượt của bạn!' };

    const uniqueIds = Array.from(new Set(payload.cardIds ?? []));
    if (uniqueIds.length === 0) return { ok: false, error: 'Vui lòng chọn ít nhất 1 lá bài!' };

    const cards = uniqueIds.map((id) => actor.hand.find((c) => c.id === id));
    if (cards.some((c) => !c)) return { ok: false, error: 'Có lá bài không tồn tại trên tay bạn!' };
    const validCards = cards as CardInstance[];

    if (validCards.some((c) => c.locked)) {
      return { ok: false, error: 'Lá bài đang bị Lock (khóa) — hãy bốc bài để giải khóa!' };
    }

    // === COMBO 5 (5 lá Mèo thường khác nhau -> lấy 1 lá từ sấp bài bỏ) ===
    if (validCards.length === 5) {
      const allCats = validCards.every((c) => isCatCard(c.type));
      const uniqueTypes = new Set(validCards.map((c) => c.type));
      if (!allCats || uniqueTypes.size !== 5) {
        return { ok: false, error: 'Combo 5 lá phải gồm đúng 5 lá Mèo thường KHÁC NHAU!' };
      }
      const eligibleDiscards = this.discardPile.filter((c) => c.type !== 'EXPLODING_KITTEN');
      if (eligibleDiscards.length === 0) {
        return { ok: false, error: 'Sấp bài bỏ chưa có lá bài nào để lấy lại!' };
      }

      this.removeCardsFromHand(actor, uniqueIds);
      this.combo5ExcludedIds = new Set(uniqueIds);
      for (const c of validCards) this.discardCard(c, actor.name);

      const pending: PendingAction = {
        id: uid('act'),
        actorId: actor.playerId,
        actorName: actor.name,
        kind: 'COMBO_5',
        cardTypes: validCards.map((c) => c.type),
        effectiveType: validCards[0].type,
        nopeCount: 0,
        endsAt: Date.now() + this.settings.nopeWindowSeconds * 1000,
        passedPlayerIds: [],
      };

      this.showArrow(actor.playerId, '__discard__', 'Lục sấp bài bỏ!', '#f59e0b', 2800, 'steal');
      this.addLog(
        `🌟 ${actor.name} đánh Combo 5 lá Mèo khác nhau — chuẩn bị lục sấp bài bỏ!`,
        'action'
      );
      this.emitAnim({
        kind: 'PLAY',
        playerId: actor.playerId,
        cardTypes: validCards.map((c) => c.type),
        count: 5,
      });
      this.emitSfx('card_play');
      this.beginPendingAction(pending);
      return { ok: true };
    }

    // === COMBO 2 OR COMBO 3 ===
    if (validCards.length >= 2) {
      if (validCards.length !== 2 && validCards.length !== 3) {
        return { ok: false, error: 'Chỉ hợp lệ với Combo 2 lá giống, 3 lá giống, hoặc 5 lá Mèo khác nhau!' };
      }
      const firstType = validCards[0].type;
      if (!isCatCard(firstType) || !validCards.every((c) => c.type === firstType)) {
        return { ok: false, error: 'Combo 2/3 lá phải là cùng một loại lá Mèo thường!' };
      }
      const target = this.getPlayer(payload.targetId);
      if (!target || !target.alive || target.playerId === actor.playerId) {
        return { ok: false, error: 'Vui lòng chọn một người chơi khác làm mục tiêu!' };
      }
      if (target.hand.length === 0) {
        return { ok: false, error: `${target.name} không còn lá bài nào trên tay!` };
      }
      if (validCards.length === 3) {
        if (!payload.guessType || payload.guessType === 'EXPLODING_KITTEN') {
          return { ok: false, error: 'Vui lòng chọn tên lá bài muốn đoán!' };
        }
      }

      this.removeCardsFromHand(actor, uniqueIds);
      for (const c of validCards) this.discardCard(c, actor.name);
      const kind = validCards.length === 2 ? 'COMBO_2' : 'COMBO_3';

      const pending: PendingAction = {
        id: uid('act'),
        actorId: actor.playerId,
        actorName: actor.name,
        kind,
        cardTypes: validCards.map((c) => c.type),
        effectiveType: firstType,
        targetId: target.playerId,
        targetName: target.name,
        guessType: kind === 'COMBO_3' ? payload.guessType : undefined,
        nopeCount: 0,
        endsAt: Date.now() + this.settings.nopeWindowSeconds * 1000,
        passedPlayerIds: [],
      };

      const label =
        kind === 'COMBO_2'
          ? 'Cướp ngẫu nhiên'
          : `Đoán ${getCardDef(payload.guessType!).shortName}`;
      this.showArrow(actor.playerId, target.playerId, label, '#f59e0b');
      this.addLog(
        `${actor.name} đánh ${validCards.length} lá ${getCardDef(firstType).name} nhắm vào ${target.name}${kind === 'COMBO_3' ? ` (đoán: ${getCardDef(payload.guessType!).name})` : ''}.`,
        'action'
      );
      this.emitAnim({
        kind: 'PLAY',
        playerId: actor.playerId,
        cardTypes: validCards.map((c) => c.type),
        count: validCards.length,
      });
      this.emitSfx(this.getImmediateActionSfx(kind, firstType));
      this.beginPendingAction(pending);
      return { ok: true };
    }

    // === SINGLE CARD ===
    const card = validCards[0];
    if (card.type === 'EXPLODING_KITTEN') {
      return { ok: false, error: 'Không thể tự đánh Mèo Nổ!' };
    }
    if (card.type === 'DEFUSE') {
      return { ok: false, error: 'Lá Gỡ Bom chỉ tự kích hoạt khi bạn bốc trúng Mèo Nổ!' };
    }
    if (card.type === 'NOPE') {
      return { ok: false, error: 'Chỉ dùng được lá ĐÉO! khi có hành động đang chờ phản ứng!' };
    }
    if (card.type === 'COUNTER') {
      return {
        ok: false,
        error: 'Lá Phản Đòn chỉ dùng để phản ứng trong 5 giây ngay khi bạn bị Tấn Công!',
      };
    }
    if (isCatCard(card.type)) {
      return { ok: false, error: 'Lá Mèo thường cần ghép combo 2/3 lá giống hoặc 5 lá khác nhau!' };
    }

    let effectiveType: CardType = card.type;
    let copiedType: CardType | undefined;

    if (card.type === 'COPIES') {
      const topType = this.getCopyableTopType();
      if (!topType) {
        if (this.discardPile.length === 0) {
          return { ok: false, error: 'Chưa có lá bài nào ngửa trên sấp bài bỏ để Copy!' };
        }
        const topCard = this.discardPile[this.discardPile.length - 1];
        const rawTop = topCard.copiedType ?? topCard.type;
        return { ok: false, error: `Không thể Copy lá ${getCardDef(rawTop).name}!` };
      }
      effectiveType = topType;
      copiedType = topType;
    }

    if (effectiveType === 'COUNTER') {
      return {
        ok: false,
        error: 'Không thể tự đánh Phản Đòn ngoài cửa sổ phản ứng 5 giây khi bị Tấn Công!',
      };
    }

    const effDef = getCardDef(effectiveType);
    let target: InternalPlayer | undefined;
    if (effDef.needsTarget) {
      target = this.getPlayer(payload.targetId);
      if (!target || !target.alive || target.playerId === actor.playerId) {
        return { ok: false, error: 'Vui lòng chọn một người chơi khác làm mục tiêu!' };
      }
      if (effectiveType === 'STEAL') {
        if (target.hand.length === 0) {
          return { ok: false, error: `${target.name} không còn lá bài nào trên tay để Cướp Bài!` };
        }
      }
      if (effectiveType === 'FAVOR') {
        const unlocked = target.hand.filter((c) => !c.locked);
        if (unlocked.length === 0) {
          return { ok: false, error: `${target.name} không có lá bài nào chưa bị khóa để Xin Xỏ!` };
        }
      }
      if (effectiveType === 'ANNOY_1' || effectiveType === 'ANNOY_2') {
        const unlocked = target.hand.filter((c) => !c.locked);
        if (unlocked.length === 0) {
          return { ok: false, error: `${target.name} không còn lá bài nào có thể khóa!` };
        }
      }
    }

    if (
      (effectiveType === 'DRAW_BOTTOM' ||
        effectiveType === 'DRAW_RANDOM' ||
        effectiveType === 'BARGAIN') &&
      this.deck.length === 0
    ) {
      return { ok: false, error: 'Sấp bài đã hết!' };
    }

    this.removeCardsFromHand(actor, [card.id]);
    this.discardCard(card, actor.name, copiedType);

    // Build arrow indicator + sword strike animation for attack cards
    let attackTarget: InternalPlayer | undefined;
    let attackTurnsPayload: number | undefined;
    if (target) {
      this.showArrow(
        actor.playerId,
        target.playerId,
        copiedType ? `Copy: ${effDef.shortName}` : effDef.shortName,
        effDef.accent
      );
    } else if (effectiveType === 'ATTACK') {
      const next = this.getNextLivingPlayer(actor.playerId);
      if (next) {
        attackTarget = next;
        const carry = this.turnsRemaining > 1 ? this.turnsRemaining : 0;
        attackTurnsPayload = carry + 2;
        this.showArrow(
          actor.playerId,
          next.playerId,
          `Tấn Công (${attackTurnsPayload} lượt)`,
          effDef.accent,
          2800,
          'attack'
        );
      }
    } else if (
      effectiveType === 'SEE_FUTURE' ||
      effectiveType === 'SHORT_FUTURE' ||
      effectiveType === 'ALTER_FUTURE' ||
      effectiveType === 'SHUFFLE' ||
      effectiveType === 'DRAW_BOTTOM' ||
      effectiveType === 'DRAW_RANDOM' ||
      effectiveType === 'BARGAIN'
    ) {
      const deckArrowMeta: Record<string, { label: string; icon: ArrowIconKind }> = {
        SEE_FUTURE: { label: 'Xem 3 lá đỉnh', icon: 'future' },
        SHORT_FUTURE: { label: 'Xem 1 lá đỉnh', icon: 'future' },
        ALTER_FUTURE: { label: 'Thao túng 5 lá', icon: 'alter' },
        SHUFFLE: { label: 'Xào sấp bài', icon: 'shuffle' },
        DRAW_BOTTOM: { label: 'Bốc đáy', icon: 'draw' },
        DRAW_RANDOM: { label: 'Bốc ngẫu nhiên', icon: 'draw' },
        BARGAIN: { label: 'Trả Giá (Rút 2 trả 1)', icon: 'bargain' },
      };
      const meta = deckArrowMeta[effectiveType];
      if (meta) {
        this.showArrow(
          actor.playerId,
          '__deck__',
          copiedType ? `Copy: ${meta.label}` : meta.label,
          effDef.accent,
          2800,
          meta.icon
        );
      }
    }

    const resolvedTarget = target ?? attackTarget;

    // For Legendary cards, start the 5s reaction countdown ~300ms before the showcase animation ends:
    // - SUPER_CAT (Emperor Cat 3-act animation = 3550ms) -> 3250ms delay
    // - COPIES / BARGAIN / ALTER_FUTURE (showcase = 2450ms) -> 2150ms delay
    const legendaryDelayMs =
      card.type === 'SUPER_CAT'
        ? 3250
        : card.type === 'COPIES' ||
            card.type === 'BARGAIN' ||
            card.type === 'ALTER_FUTURE' ||
            effectiveType === 'ALTER_FUTURE'
          ? 2150
          : 0;
    const nowTs = Date.now();
    const startsAt = nowTs + legendaryDelayMs;

    const pending: PendingAction = {
      id: uid('act'),
      actorId: actor.playerId,
      actorName: actor.name,
      kind: 'CARD',
      cardTypes: [card.type],
      effectiveType,
      targetId: resolvedTarget?.playerId,
      targetName: resolvedTarget?.name,
      nopeCount: 0,
      startsAt,
      endsAt: startsAt + this.settings.nopeWindowSeconds * 1000,
      passedPlayerIds: [],
      attackTurns: attackTurnsPayload,
    };

    const actionDesc = copiedType
      ? `${actor.name} đánh Copy → sao chép [${effDef.name}]`
      : `${actor.name} đánh [${effDef.name}]`;
    this.addLog(
      resolvedTarget ? `${actionDesc} nhắm vào ${resolvedTarget.name}.` : `${actionDesc}.`,
      effDef.isExpansion ? 'expansion' : 'action'
    );
    this.emitAnim({
      kind: 'PLAY',
      playerId: actor.playerId,
      cardTypes: [card.type],
      copiedType,
      count: 1,
    });
    const swordIntensity =
      effectiveType === 'ATTACK' && attackTurnsPayload
        ? attackTurnsPayload <= 2
          ? 1
          : Math.min(8, attackTurnsPayload)
        : 1;

    if (attackTarget && effectiveType === 'ATTACK') {
      this.emitAnim({
        kind: 'SWORD_STRIKE',
        playerId: actor.playerId,
        targetId: attackTarget.playerId,
        isCounter: false,
        count: swordIntensity,
      });
    }
    if (card.type === 'COPIES') {
      this.emitSfx('copies');
    }
    this.emitSfx(
      this.getImmediateActionSfx('CARD', effectiveType),
      undefined,
      effectiveType === 'ATTACK' ? swordIntensity : undefined
    );
    this.beginPendingAction(pending);
    return { ok: true };
  }

  private beginPendingAction(pending: PendingAction): void {
    this.clearTurnTimer(); // Pause & will reset to full duration once resolved
    this.pendingAction = pending;
    this.scheduleNopeResolution();
    this.emitState();
  }

  private scheduleNopeResolution(): void {
    this.clearNopeTimer();
    if (!this.pendingAction) return;
    const delay = Math.max(100, this.pendingAction.endsAt - Date.now());
    this.nopeTimer = setTimeout(() => {
      this.resolvePendingAction();
    }, delay);
  }

  public playNope(playerId: string): { ok: boolean; error?: string } {
    if (this.status !== 'PLAYING' || !this.pendingAction) {
      return { ok: false, error: 'Hiện không có hành động nào để chặn!' };
    }
    const player = this.getPlayer(playerId);
    if (!player || !player.alive) return { ok: false, error: 'Bạn không thể dùng ĐÉO!!' };

    if (!canPlayerPlayNope(this.pendingAction, playerId)) {
      if (this.pendingAction.nopeCount % 2 === 0 && this.pendingAction.actorId === playerId) {
        return {
          ok: false,
          error: 'Không thể dùng ĐÉO! lên chính lá bài của mình (chỉ dùng để phản chặn khi bị người khác chặn)!',
        };
      }
      return { ok: false, error: 'Bạn không thể tự chặn lá ĐÉO! vừa đánh của chính mình!' };
    }

    const nopeCard = player.hand.find((c) => c.type === 'NOPE' && !c.locked);
    if (!nopeCard) {
      return { ok: false, error: 'Bạn không có lá ĐÉO! (hoặc lá đang bị khóa)!' };
    }

    this.removeCardsFromHand(player, [nopeCard.id]);
    this.discardCard(nopeCard, player.name);

    this.pendingAction.nopeCount += 1;
    this.pendingAction.lastNopeById = player.playerId;
    this.pendingAction.lastNopeByName = player.name;
    this.pendingAction.passedPlayerIds = [];
    const nopeNow = Date.now();
    this.pendingAction.startsAt = nopeNow;
    this.pendingAction.endsAt = nopeNow + this.settings.nopeWindowSeconds * 1000;

    const isNegated = this.pendingAction.nopeCount % 2 === 1;
    this.addLog(
      isNegated
        ? `🚫 ${player.name} đánh [ĐÉO!] — chặn hành động của ${this.pendingAction.actorName}!`
        : `✅ ${player.name} đánh [ĐÉO!] đè lên — thành CHO PHÉP (YUP)!`,
      'nope'
    );

    const actor = this.getPlayer(this.pendingAction.actorId);
    if (actor && actor.playerId !== player.playerId) {
      this.showArrow(
        player.playerId,
        actor.playerId,
        isNegated ? 'ĐÉO!' : 'PHẢN CHẶN!',
        '#3b82f6',
        1800
      );
    }

    this.emitAnim({
      kind: 'PLAY',
      playerId: player.playerId,
      cardTypes: ['NOPE'],
      count: 1,
    });
    this.emitSfx('nope');
    this.scheduleNopeResolution();
    this.emitState();
    return { ok: true };
  }

  /**
   * Plays COUNTER as a 5-second reaction card (just like Nope) against an incoming ATTACK or COUNTER!
   */
  public playCounter(playerId: string): { ok: boolean; error?: string } {
    if (this.status !== 'PLAYING' || !this.pendingAction) {
      return { ok: false, error: 'Hiện không có đòn Tấn Công nào để Phản Đòn!' };
    }
    const player = this.getPlayer(playerId);
    if (!player || !player.alive) return { ok: false, error: 'Bạn không thể dùng Phản Đòn!' };

    const pending = this.pendingAction;
    if (!canPlayerPlayCounter(pending, playerId)) {
      return {
        ok: false,
        error: 'Chỉ người đang bị Tấn Công (và đòn chưa bị chặn) mới có thể dùng Phản Đòn trong 5 giây!',
      };
    }

    const counterCard = player.hand.find((c) => c.type === 'COUNTER' && !c.locked);
    if (!counterCard) {
      return { ok: false, error: 'Bạn không có lá Phản Đòn (hoặc lá đang bị khóa)!' };
    }

    const originalAttacker = this.getPlayer(pending.actorId);
    if (!originalAttacker || !originalAttacker.alive) {
      return { ok: false, error: 'Người tấn công không còn trên bàn!' };
    }

    const reflectedTurns = Math.max(2, pending.attackTurns ?? 2);

    this.removeCardsFromHand(player, [counterCard.id]);
    this.discardCard(counterCard, player.name);

    // Replace pending action with a new 5-second COUNTER reaction window aimed back at the attacker!
    this.pendingAction = {
      id: uid('act'),
      actorId: player.playerId,
      actorName: player.name,
      kind: 'CARD',
      cardTypes: ['COUNTER'],
      effectiveType: 'COUNTER',
      targetId: originalAttacker.playerId,
      targetName: originalAttacker.name,
      nopeCount: 0,
      endsAt: Date.now() + this.settings.nopeWindowSeconds * 1000,
      passedPlayerIds: [],
      attackTurns: reflectedTurns,
      counterOrigin: {
        originalAttackerId: originalAttacker.playerId,
        originalVictimId: player.playerId,
        attackTurns: reflectedTurns,
      },
    };

    this.showArrow(
      player.playerId,
      originalAttacker.playerId,
      `PHẢN ĐÒN x${reflectedTurns}!`,
      '#ea580c',
      2800
    );
    this.addLog(
      `🛡️ ${player.name} phản ứng [PHẢN ĐÒN!] — dội ngược ${reflectedTurns} lượt về ${originalAttacker.name}!`,
      'expansion'
    );
    this.emitAnim({
      kind: 'PLAY',
      playerId: player.playerId,
      cardTypes: ['COUNTER'],
      count: 1,
    });
    const counterIntensity = reflectedTurns <= 2 ? 1 : Math.min(8, reflectedTurns);
    this.emitAnim({
      kind: 'SWORD_STRIKE',
      playerId: player.playerId,
      targetId: originalAttacker.playerId,
      isCounter: true,
      count: counterIntensity,
    });
    this.emitSfx('counter', undefined, counterIntensity);
    this.scheduleNopeResolution();
    this.emitState();
    return { ok: true };
  }

  public passNope(playerId: string): void {
    if (!this.pendingAction) return;
    const player = this.getPlayer(playerId);
    if (!player || !player.alive) return;
    if (!this.pendingAction.passedPlayerIds.includes(playerId)) {
      this.pendingAction.passedPlayerIds.push(playerId);
    }
    // Always keep the full 5s reaction window running even if nobody holds a Nope card,
    // so hand information is never leaked!
    this.callbacks.onStateChange(this.roomCode);
  }

  private resolvePendingAction(): void {
    this.clearNopeTimer();
    const pending = this.pendingAction;
    if (!pending) return;
    this.pendingAction = null;

    if (pending.nopeCount % 2 === 1) {
      this.combo5ExcludedIds.clear();
      // If a COUNTER reaction was Noped, the original incoming ATTACK still lands on the victim!
      if (pending.effectiveType === 'COUNTER' && pending.counterOrigin) {
        const victim = this.getPlayer(pending.counterOrigin.originalVictimId);
        const origAttacker = this.getPlayer(pending.counterOrigin.originalAttackerId);
        this.addLog(
          `🚫 Phản Đòn của ${pending.actorName} đã bị chặn! Đòn tấn công (${pending.counterOrigin.attackTurns} lượt) vẫn giáng xuống ${victim?.name ?? pending.actorName}!`,
          'nope'
        );
        if (victim && victim.alive) {
          this.currentTurnPlayerId = victim.playerId;
          this.turnsRemaining = pending.counterOrigin.attackTurns;
          this.lastAttackerId = origAttacker?.playerId ?? null;
        }
        this.resetTurnTimer();
        this.emitState();
        return;
      }
      this.addLog(
        `Hành động [${pending.kind === 'COMBO_5' ? 'Combo 5 lá' : getCardDef(pending.effectiveType).name}] của ${pending.actorName} đã bị hủy bỏ!`,
        'nope'
      );
      this.resetTurnTimer();
      this.emitState();
      return;
    }

    const actor = this.getPlayer(pending.actorId);
    if (!actor || !actor.alive) {
      this.resetTurnTimer();
      this.emitState();
      return;
    }

    // === COMBO 5 ===
    if (pending.kind === 'COMBO_5') {
      const eligible = this.discardPile.filter(
        (c) => c.type !== 'EXPLODING_KITTEN' && !this.combo5ExcludedIds.has(c.id)
      );
      this.combo5ExcludedIds.clear();
      if (eligible.length > 0) {
        const pickWindowSec = 20;
        this.clearInteractionTimer();
        this.interaction = {
          type: 'DISCARD_PICK',
          playerId: actor.playerId,
          discardCards: eligible.map((c) => ({ ...c })),
          endsAt: Date.now() + pickWindowSec * 1000,
          durationSeconds: pickWindowSec,
        };
        if (!this.isBotControlled(actor)) {
          this.interactionTimer = setTimeout(() => {
            const fallback = eligible[crypto.randomInt(0, eligible.length)];
            if (fallback) {
              this.discardPick(actor.playerId, fallback.id, true);
            }
          }, pickWindowSec * 1000);
        }
        this.addLog(
          `🌟 ${actor.name} đang chọn 1 lá bài từ sấp bài bỏ (tối đa ${pickWindowSec}s)...`,
          'success'
        );
      } else {
        this.resetTurnTimer();
      }
      this.emitState();
      return;
    }

    // === COMBO 2 ===
    if (pending.kind === 'COMBO_2') {
      const target = this.getPlayer(pending.targetId);
      if (target && target.alive && target.hand.length > 0) {
        const randIdx = crypto.randomInt(0, target.hand.length);
        const [stolen] = target.hand.splice(randIdx, 1);
        stolen.locked = false;
        actor.hand = sortHandCards([...actor.hand, stolen]);
        this.showArrow(actor.playerId, target.playerId, 'Đã cướp 1 lá!', '#22c55e');
        this.emitAnim({
          kind: 'TRANSFER',
          playerId: target.playerId,
          targetId: actor.playerId,
          count: 1,
        });
        this.addLog(`${actor.name} đã cướp thành công 1 lá ngẫu nhiên từ ${target.name}!`, 'success');
      }
      this.resetTurnTimer();
      this.emitState();
      return;
    }

    // === COMBO 3 ===
    if (pending.kind === 'COMBO_3' && pending.guessType) {
      const target = this.getPlayer(pending.targetId);
      if (target && target.alive) {
        const foundIdx = target.hand.findIndex((c) => c.type === pending.guessType);
        if (foundIdx !== -1) {
          const [stolen] = target.hand.splice(foundIdx, 1);
          stolen.locked = false;
          actor.hand = sortHandCards([...actor.hand, stolen]);
          this.showArrow(actor.playerId, target.playerId, 'Đoán trúng!', '#22c55e');
          this.emitAnim({
            kind: 'TRANSFER',
            playerId: target.playerId,
            targetId: actor.playerId,
            cardTypes: [stolen.type],
            count: 1,
          });
          this.addLog(
            `${actor.name} đoán TRÚNG [${getCardDef(pending.guessType).name}] và lấy từ ${target.name}!`,
            'success'
          );
        } else {
          this.addLog(
            `${actor.name} đoán [${getCardDef(pending.guessType).name}] nhưng ${target.name} không có!`,
            'info'
          );
        }
      }
      this.resetTurnTimer();
      this.emitState();
      return;
    }

    // === SINGLE CARD EFFECTS ===
    // Note: Immediate card SFX already fired when played in playCards().
    switch (pending.effectiveType) {
      case 'ATTACK': {
        const next = this.getPlayer(pending.targetId) ?? this.getNextLivingPlayer(actor.playerId);
        if (next && next.alive) {
          const carry = this.turnsRemaining > 1 ? this.turnsRemaining : 0;
          this.turnsRemaining = pending.attackTurns ?? carry + 2;
          this.lastAttackerId = actor.playerId;
          this.currentTurnPlayerId = next.playerId;
          this.showArrow(actor.playerId, next.playerId, `Bốc ${this.turnsRemaining} lượt!`, '#ef4444');
          this.addLog(
            `⚔️ ${actor.name} Tấn Công thành công! ${next.name} phải bốc ${this.turnsRemaining} lượt liên tiếp.`,
            'action'
          );
        }
        break;
      }

      case 'SELF_ATTACK': {
        this.turnsRemaining += 1;
        this.addLog(
          `🤦 ${actor.name} Tự Vả! Tổng số lượt phải bốc tăng lên ${this.turnsRemaining}.`,
          'expansion'
        );
        break;
      }

      case 'COUNTER': {
        const recipient =
          this.getPlayer(pending.targetId) ??
          this.getPlayer(this.lastAttackerId) ??
          this.getNextLivingPlayer(actor.playerId);
        if (recipient && recipient.alive) {
          const reflected = Math.max(2, pending.attackTurns ?? this.turnsRemaining);
          this.lastAttackerId = actor.playerId;
          this.currentTurnPlayerId = recipient.playerId;
          this.turnsRemaining = reflected;
          this.showArrow(
            actor.playerId,
            recipient.playerId,
            `DỘI ${reflected} LƯỢT!`,
            '#ea580c',
            3000
          );
          this.addLog(
            `🛡️ ${actor.name} PHẢN ĐÒN thành công! ${recipient.name} phải bốc ${reflected} lượt liên tiếp!`,
            'expansion'
          );
        }
        break;
      }

      case 'SKIP': {
        this.turnsRemaining -= 1;
        if (this.turnsRemaining <= 0) {
          const next = this.getNextLivingPlayer(actor.playerId);
          this.currentTurnPlayerId = next?.playerId ?? null;
          this.turnsRemaining = 1;
          this.lastAttackerId = null;
          this.addLog(
            `⏭️ ${actor.name} Bỏ Lượt an toàn. Tới lượt ${next?.name ?? ''}.`,
            'info'
          );
        } else {
          this.addLog(
            `⏭️ ${actor.name} Bỏ 1 lượt bốc (còn phải bốc ${this.turnsRemaining} lượt).`,
            'info'
          );
        }
        break;
      }

      case 'REVERSE': {
        this.direction = this.direction === 1 ? -1 : 1;
        const dirText = this.direction === 1 ? 'thuận chiều ↻' : 'ngược chiều ↺';
        this.turnsRemaining -= 1;
        if (this.turnsRemaining <= 0) {
          const next = this.getNextLivingPlayer(actor.playerId);
          this.currentTurnPlayerId = next?.playerId ?? null;
          this.turnsRemaining = 1;
          this.lastAttackerId = null;
          this.addLog(
            `🔄 ${actor.name} đánh [Đảo Chiều] (${dirText}) & bỏ lượt an toàn! Tới lượt ${next?.name ?? ''}.`,
            'expansion'
          );
        } else {
          this.addLog(
            `🔄 ${actor.name} đánh [Đảo Chiều] (${dirText}) & bỏ 1 lượt bốc (còn phải bốc ${this.turnsRemaining} lượt).`,
            'expansion'
          );
        }
        break;
      }

      case 'SHUFFLE': {
        if (this.deck.length >= 2) {
          const beforeOrder = this.deck.map((c) => c.id).join(',');
          // Cryptographic Fisher-Yates shuffle; retry once if tiny deck randomly matched exact prior order
          for (let attempt = 0; attempt < 5; attempt++) {
            shuffleInPlace(this.deck);
            if (this.deck.map((c) => c.id).join(',') !== beforeOrder) break;
          }
        }
        this.clearBotMemory();
        // Clear any stale peek windows so nobody views outdated pre-shuffle top cards
        for (const p of this.players) {
          p.peekData = null;
        }
        this.emitAnim({
          kind: 'SHUFFLE_DECK',
          playerId: actor.playerId,
          count: Math.min(6, this.deck.length),
        });
        this.addLog(`🔀 ${actor.name} đã Xào Bài! Thứ tự sấp bài đã được xáo trộn mới hoàn toàn.`, 'info');
        break;
      }

      case 'SHORT_FUTURE': {
        const peekCards = this.deck.slice(0, 1).map((c) => ({ ...c }));
        if (this.isBotControlled(actor)) {
          this.botKnownTopCards.set(
            actor.playerId,
            peekCards.map((c) => c.type)
          );
        } else {
          actor.peekData = {
            title: 'Soi 1 (1 lá trên cùng)',
            cards: peekCards,
            openedAt: Date.now(),
          };
        }
        this.addLog(`👁️ ${actor.name} lén nhìn 1 lá trên cùng (Soi 1).`, 'expansion');
        break;
      }

      case 'SEE_FUTURE': {
        const peekCards = this.deck.slice(0, 3).map((c) => ({ ...c }));
        if (this.isBotControlled(actor)) {
          this.botKnownTopCards.set(
            actor.playerId,
            peekCards.map((c) => c.type)
          );
        } else {
          actor.peekData = {
            title: 'Soi 3 (3 lá trên cùng)',
            cards: peekCards,
            openedAt: Date.now(),
          };
        }
        this.addLog(`🔮 ${actor.name} xem trước 3 lá trên cùng của sấp bài.`, 'info');
        break;
      }

      case 'ALTER_FUTURE': {
        const topCards = this.deck.slice(0, 5).map((c) => ({ ...c }));
        if (topCards.length === 0) break;
        const alterWindowSec = 15;
        this.clearInteractionTimer();
        this.interaction = {
          type: 'ALTER_FUTURE',
          playerId: actor.playerId,
          cards: topCards,
          endsAt: Date.now() + alterWindowSec * 1000,
          durationSeconds: alterWindowSec,
        };
        if (!this.isBotControlled(actor)) {
          this.interactionTimer = setTimeout(() => {
            this.alterFutureConfirm(
              actor.playerId,
              topCards.map((c) => c.id),
              true
            );
          }, alterWindowSec * 1000);
        }
        this.addLog(
          `✨ ${actor.name} thi triển [Thao túng] (${topCards.length} lá trên cùng — tối đa 15s)!`,
          'expansion'
        );
        break;
      }

      case 'STEAL': {
        const target = this.getPlayer(pending.targetId);
        if (target && target.alive && target.hand.length > 0) {
          const randIdx = crypto.randomInt(0, target.hand.length);
          const [stolen] = target.hand.splice(randIdx, 1);
          stolen.locked = false;
          actor.hand = sortHandCards([...actor.hand, stolen]);
          this.showArrow(actor.playerId, target.playerId, 'Đã cướp 1 lá!', '#facc15');
          this.emitAnim({
            kind: 'TRANSFER',
            playerId: target.playerId,
            targetId: actor.playerId,
            count: 1,
          });
          this.addLog(
            `🦝 ${actor.name} đã dùng [Cướp Bài] cướp ngẫu nhiên 1 lá từ ${target.name}!`,
            'expansion'
          );
        }
        break;
      }

      case 'FAVOR': {
        const target = this.getPlayer(pending.targetId);
        if (target && target.alive) {
          const unlockedIds = target.hand.filter((c) => !c.locked).map((c) => c.id);
          if (unlockedIds.length === 0) {
            this.addLog(`${target.name} không còn lá bài nào chưa khóa để đưa!`, 'info');
          } else {
            const favorWindowSec = 15;
            this.clearInteractionTimer();
            this.interaction = {
              type: 'FAVOR_GIVE',
              playerId: target.playerId,
              requesterId: actor.playerId,
              requesterName: actor.name,
              availableCardIds: unlockedIds,
              endsAt: Date.now() + favorWindowSec * 1000,
              durationSeconds: favorWindowSec,
            };
            if (!this.isBotControlled(target)) {
              this.interactionTimer = setTimeout(() => {
                const pickId = unlockedIds[crypto.randomInt(0, unlockedIds.length)];
                this.favorGive(target.playerId, pickId, true);
              }, favorWindowSec * 1000);
            }
            this.showArrow(actor.playerId, target.playerId, 'Chờ đưa bài (15s)...', '#eab308', 4000);
            this.addLog(`🙏 ${actor.name} yêu cầu ${target.name} đưa 1 lá bài (tối đa 15s)!`, 'action');
          }
        }
        break;
      }

      case 'ANNOY_1':
      case 'ANNOY_2': {
        const target = this.getPlayer(pending.targetId);
        if (target && target.alive) {
          const countWanted = pending.effectiveType === 'ANNOY_2' ? 2 : 1;
          const unlocked = target.hand.filter((c) => !c.locked);
          const count = Math.min(countWanted, unlocked.length);
          if (count <= 0) {
            this.addLog(`${target.name} không còn lá bài nào chưa bị khóa!`, 'info');
          } else {
            shuffleInPlace(unlocked);
            const chosen = unlocked.slice(0, count);
            for (const c of chosen) {
              c.locked = true;
            }
            this.showArrow(
              actor.playerId,
              target.playerId,
              `👹 Khóa ngẫu nhiên ${chosen.length} lá!`,
              '#ef4444',
              2800
            );
            this.addLog(
              `👹 ${actor.name} dùng Lock — khóa ngẫu nhiên ${chosen.length} lá trên tay ${target.name} (mở khi bốc bài)!`,
              'expansion'
            );
          }
        }
        break;
      }

      case 'DRAW_BOTTOM': {
        this.performDraw(actor, this.deck.length - 1, 'từ đáy');
        return;
      }

      case 'DRAW_RANDOM': {
        if (this.deck.length === 0) break;
        this.interaction = {
          type: 'DRAW_RANDOM',
          playerId: actor.playerId,
          deckSize: this.deck.length,
        };
        this.addLog(`🎲 ${actor.name} đang chọn vị trí bất kỳ trong sấp bài để bốc...`, 'expansion');
        break;
      }

      case 'SUPER_CAT': {
        const donors: string[] = [];
        let collectedCount = 0;

        for (const opp of this.players) {
          if (!opp.alive || opp.playerId === actor.playerId) continue;
          const catCards = opp.hand.filter((c) => isCatCard(c.type));
          if (catCards.length === 0) continue;

          // Fair selection: prefer an unlocked singleton regular cat card first, then any unlocked cat, else any cat
          const counts = new Map<CardType, number>();
          for (const c of catCards) {
            counts.set(c.type, (counts.get(c.type) ?? 0) + 1);
          }
          const unlockedCats = catCards.filter((c) => !c.locked);
          const unlockedSingletons = unlockedCats.filter((c) => (counts.get(c.type) ?? 0) === 1);
          const pool =
            unlockedSingletons.length > 0
              ? unlockedSingletons
              : unlockedCats.length > 0
                ? unlockedCats
                : catCards;

          const picked = pool[crypto.randomInt(0, pool.length)];
          const idx = opp.hand.findIndex((c) => c.id === picked.id);
          if (idx === -1) continue;

          const [taken] = opp.hand.splice(idx, 1);
          taken.locked = false;
          actor.hand.push(taken);
          collectedCount += 1;
          donors.push(`${opp.name} (${getCardDef(taken.type).shortName})`);

          this.emitAnim({
            kind: 'TRANSFER',
            playerId: opp.playerId,
            targetId: actor.playerId,
            cardTypes: [taken.type],
            count: 1,
          });
        }

        if (collectedCount > 0) {
          actor.hand = sortHandCards(actor.hand);
          this.addLog(
            `👑 [Vua mèo] thu hoạch ${collectedCount} lá Mèo thường về tay ${actor.name}: ${donors.join(', ')}!`,
            'success'
          );
          this.emitSfx('steal');
        } else {
          this.addLog(
            `👑 [Vua mèo] đã kích hoạt nhưng không có đối thủ nào cầm lá Mèo thường!`,
            'expansion'
          );
        }
        break;
      }

      case 'BARGAIN': {
        const drawCount = Math.min(2, this.deck.length);
        if (drawCount <= 0) break;
        const drawnCards = this.deck.splice(0, drawCount);

        // Advance Bot AI known-top memory by drawCount
        for (const [botId, arr] of this.botKnownTopCards.entries()) {
          if (arr.length > 0) this.botKnownTopCards.set(botId, arr.slice(drawCount));
        }

        // Drawing cards unlocks any Annoy-locked cards; drawn bombs stay safely in hand until return choice!
        this.unlockAllCards(actor);
        actor.hand = sortHandCards([...actor.hand, ...drawnCards]);

        this.emitAnim({
          kind: 'DRAW',
          playerId: actor.playerId,
          count: drawnCards.length,
        });
        this.emitSfx('card_draw');

        const pickWindowSec = 8;
        this.clearInteractionTimer();
        this.interaction = {
          type: 'BARGAIN_PICK',
          playerId: actor.playerId,
          drawnCards: drawnCards.map((c) => ({ ...c })),
          endsAt: Date.now() + pickWindowSec * 1000,
          durationSeconds: pickWindowSec,
        };

        if (!this.isBotControlled(actor)) {
          this.interactionTimer = setTimeout(() => {
            const p = this.getPlayer(actor.playerId);
            if (!p || p.hand.length === 0) return;
            // Smart timeout fallback: prioritize returning a bomb if one was drawn!
            const bombInHand = p.hand.find((c) => c.type === 'EXPLODING_KITTEN');
            const fallbackCard = bombInHand ?? p.hand[crypto.randomInt(0, p.hand.length)];
            this.bargainPick(actor.playerId, fallbackCard.id, true);
          }, pickWindowSec * 1000);
        }

        this.addLog(
          `⚖️ ${actor.name} kích hoạt [Trả Giá] — rút ${drawnCards.length} lá và đang chọn 1 lá nhét lại vào sấp bài (${pickWindowSec}s)...`,
          'expansion'
        );
        this.emitState();
        return;
      }

      default:
        break;
    }

    this.resetTurnTimer();
    this.emitState();
  }

  public drawCard(playerId: string): { ok: boolean; error?: string } {
    if (this.status !== 'PLAYING') return { ok: false, error: 'Trận đấu chưa bắt đầu!' };
    const player = this.getPlayer(playerId);
    if (!player || !player.alive) return { ok: false, error: 'Bạn không thể bốc bài!' };
    if (this.isBusy()) return { ok: false, error: 'Đang chờ xử lý hiệu ứng hiện tại!' };
    if (this.currentTurnPlayerId !== playerId) return { ok: false, error: 'Chưa tới lượt của bạn!' };
    if (this.deck.length === 0) return { ok: false, error: 'Sấp bài đã hết!' };

    this.performDraw(player, 0, 'trên đỉnh');
    return { ok: true };
  }

  private performDraw(player: InternalPlayer, index: number, sourceLabel: string): void {
    this.clearTurnTimer();
    const clampedIdx = Math.max(0, Math.min(this.deck.length - 1, index));
    const [drawn] = this.deck.splice(clampedIdx, 1);

    // Emit card draw animation for all clients
    this.emitAnim({
      kind: 'DRAW',
      playerId: player.playerId,
      count: 1,
    });

    if (clampedIdx === 0) {
      for (const [botId, arr] of this.botKnownTopCards.entries()) {
        if (arr.length > 0) this.botKnownTopCards.set(botId, arr.slice(1));
      }
    } else if (clampedIdx < 5) {
      this.clearBotMemory();
    }

    if (drawn.type === 'EXPLODING_KITTEN') {
      this.handleDrawnBomb(player, drawn, sourceLabel);
      return;
    }

    player.hand = sortHandCards([...player.hand, drawn]);
    this.unlockAllCards(player);
    this.addLog(`${player.name} đã bốc 1 lá ${sourceLabel}.`, 'info');
    this.emitSfx('card_draw');
    this.advanceAfterSafeDraw(player);
    this.emitState();
  }

  /**
   * Shared bomb resolution handler used by regular draws, bottom/random draws,
   * and any remaining bomb left on hand after resolving BARGAIN (Trả Giá).
   */
  private handleDrawnBomb(player: InternalPlayer, bombCard: CardInstance, sourceLabel: string): void {
    const hasDefuse = player.hand.some((c) => c.type === 'DEFUSE' && !c.locked);
    if (hasDefuse) {
      this.clearInteractionTimer();
      const defuseWindowSec = 5;
      this.interaction = {
        type: 'BOMB_DEFUSE',
        playerId: player.playerId,
        endsAt: Date.now() + defuseWindowSec * 1000,
        durationSeconds: defuseWindowSec,
      };
      this.addLog(
        `💣 ${player.name} bốc trúng MÈO NỔ (${sourceLabel})! Đang đếm ngược 5s để tung [Gỡ Bom]...`,
        'danger'
      );
      this.emitSfx('bomb_drawn');

      // Bot AI (including Bot takeover) waits 2 seconds before playing Defuse; human has 5s before auto-defuse
      const delayMs = this.isBotControlled(player) ? 2000 : defuseWindowSec * 1000;
      this.interactionTimer = setTimeout(() => {
        this.useDefuse(player.playerId, true);
      }, delayMs);

      this.emitState();
      return;
    }

    const hasLockedDefuse = player.hand.some((c) => c.type === 'DEFUSE' && c.locked);
    player.alive = false;
    this.discardCard(bombCard, player.name);
    this.unlockAllCards(player);
    this.addLog(
      hasLockedDefuse
        ? `💥 BÙM!! ${player.name} bốc trúng MÈO NỔ và Gỡ Bom đang bị KHÓA bởi Lock — BỊ LOẠI!`
        : `💥 BÙM!! ${player.name} bốc trúng MÈO NỔ (${sourceLabel}) và KHÔNG có Gỡ Bom — BỊ LOẠI!`,
      'danger'
    );
    this.emitAnim({
      kind: 'EXPLOSION',
      playerId: player.playerId,
      playerName: player.name,
      cardTypes: ['EXPLODING_KITTEN'],
      count: 1,
    });
    this.emitSfx('explode');

    if (!this.checkWinner()) {
      const next = this.getNextLivingPlayer(player.playerId);
      this.currentTurnPlayerId = next?.playerId ?? null;
      this.turnsRemaining = 1;
      this.lastAttackerId = null;
      if (next) {
        this.addLog(`Lượt tiếp theo thuộc về ${next.name}.`, 'info');
      }
      this.resetTurnTimer();
    }
    this.emitState();
  }

  private advanceAfterSafeDraw(player: InternalPlayer): void {
    this.turnsRemaining -= 1;
    if (this.turnsRemaining <= 0) {
      const next = this.getNextLivingPlayer(player.playerId);
      this.currentTurnPlayerId = next?.playerId ?? null;
      this.turnsRemaining = 1;
      this.lastAttackerId = null;
      if (next) {
        this.emitSfx('turn', next.playerId);
      }
    } else {
      this.addLog(`${player.name} vẫn còn ${this.turnsRemaining} lượt phải bốc!`, 'action');
    }
    this.resetTurnTimer();
  }

  private checkWinner(): boolean {
    const alive = this.getLivingPlayers();
    if (alive.length <= 1) {
      this.status = 'FINISHED';
      this.winnerId = alive[0]?.playerId ?? null;
      this.currentTurnPlayerId = null;
      this.interaction = null;
      this.pendingAction = null;
      this.clearNopeTimer();
      this.clearTurnTimer();
      this.clearInteractionTimer();
      if (alive[0]) {
        this.addLog(`🏆 ${alive[0].name} là người sống sót cuối cùng và CHIẾN THẮNG!`, 'success');
      }
      this.emitSfx('win');
      return true;
    }
    return false;
  }

  public favorGive(
    playerId: string,
    cardId: string,
    isAuto = false
  ): { ok: boolean; error?: string } {
    const inter = this.interaction;
    if (!inter || inter.type !== 'FAVOR_GIVE' || inter.playerId !== playerId) {
      return { ok: false, error: 'Không phải lúc đưa bài Xin Xỏ!' };
    }
    const victim = this.getPlayer(playerId);
    const requester = this.getPlayer(inter.requesterId);
    if (!victim || !requester) {
      this.clearInteractionTimer();
      this.interaction = null;
      this.resetTurnTimer();
      this.emitState();
      return { ok: false, error: 'Người chơi không tồn tại!' };
    }
    const idx = victim.hand.findIndex((c) => c.id === cardId && !c.locked);
    if (idx === -1) return { ok: false, error: 'Vui lòng chọn 1 lá bài hợp lệ (không bị khóa)!' };

    this.clearInteractionTimer();
    const [given] = victim.hand.splice(idx, 1);
    requester.hand = sortHandCards([...requester.hand, given]);
    this.interaction = null;
    this.showArrow(victim.playerId, requester.playerId, 'Đã đưa 1 lá', '#eab308');
    this.emitAnim({
      kind: 'TRANSFER',
      playerId: victim.playerId,
      targetId: requester.playerId,
      count: 1,
    });
    this.addLog(
      isAuto
        ? `⏰ Hết 15s — hệ thống tự chọn 1 lá của ${victim.name} đưa cho ${requester.name} (Xin Xỏ).`
        : `${victim.name} đã đưa 1 lá bài cho ${requester.name} (Xin Xỏ).`,
      'action'
    );
    this.emitSfx('steal');
    this.resetTurnTimer();
    this.emitState();
    return { ok: true };
  }

  public useDefuse(playerId: string, isAuto = false): { ok: boolean; error?: string } {
    const inter = this.interaction;
    if (!inter || inter.type !== 'BOMB_DEFUSE' || inter.playerId !== playerId) {
      return { ok: false, error: 'Hiện không có Mèo Nổ cần gỡ!' };
    }
    const player = this.getPlayer(playerId);
    if (!player || !player.alive) {
      this.clearInteractionTimer();
      this.interaction = null;
      this.emitState();
      return { ok: false, error: 'Người chơi không hợp lệ!' };
    }

    const defuseIdx = player.hand.findIndex((c) => c.type === 'DEFUSE' && !c.locked);
    if (defuseIdx === -1) {
      return { ok: false, error: 'Bạn không có lá Gỡ Bom hợp lệ!' };
    }

    this.clearInteractionTimer();
    const [defuse] = player.hand.splice(defuseIdx, 1);
    this.discardCard(defuse, player.name);
    this.unlockAllCards(player);

    this.emitAnim({
      kind: 'PLAY',
      playerId: player.playerId,
      cardTypes: ['DEFUSE'],
      count: 1,
    });
    this.emitSfx('defuse');

    if (this.isBotControlled(player)) {
      this.addLog(`🛡️ ${player.name} đã tung lá [Gỡ Bom] thành công!`, 'success');
    } else if (isAuto) {
      this.addLog(`⏰ Hết 5s — tự động đánh lá [Gỡ Bom] cứu ${player.name}!`, 'success');
    } else {
      this.addLog(`🛡️ ${player.name} đã đánh lá [Gỡ Bom] kịp thời!`, 'success');
    }

    const insertWindowSec = 15;
    this.interaction = {
      type: 'DEFUSE_INSERT',
      playerId: player.playerId,
      deckSize: this.deck.length,
      endsAt: Date.now() + insertWindowSec * 1000,
      durationSeconds: insertWindowSec,
    };

    // Max 15s to reinsert bomb; if expired, auto-insert at top (position 0)
    if (!this.isBotControlled(player)) {
      this.interactionTimer = setTimeout(() => {
        this.defuseInsert(player.playerId, 0, true);
      }, insertWindowSec * 1000);
    }

    this.emitState();
    return { ok: true };
  }

  public defuseInsert(
    playerId: string,
    position: number,
    isAuto = false
  ): { ok: boolean; error?: string } {
    const inter = this.interaction;
    if (!inter || inter.type !== 'DEFUSE_INSERT' || inter.playerId !== playerId) {
      return { ok: false, error: 'Không thể nhét Mèo Nổ lúc này!' };
    }
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, error: 'Người chơi không tồn tại!' };

    this.clearInteractionTimer();
    const pos = Math.max(0, Math.min(this.deck.length, Math.floor(position)));
    this.deck.splice(pos, 0, makeCard('EXPLODING_KITTEN'));
    this.clearBotMemory();
    this.interaction = null;

    // Emit reverse flying bomb animation back into draw pile
    this.emitAnim({
      kind: 'INSERT_BOMB',
      playerId: player.playerId,
      cardTypes: ['EXPLODING_KITTEN'],
      count: 1,
    });

    this.addLog(
      isAuto
        ? `⏰ Hết 15s — Mèo Nổ của ${player.name} tự động gài lại vào vị trí đầu tiên trên sấp bài!`
        : `🔒 ${player.name} đã bí mật nhét lại Mèo Nổ vào sấp bài.`,
      'success'
    );

    // Edge case: if player held 2 bombs from Trả Giá and chose to keep both, resolve the remaining bomb!
    const extraBombIdx = player.hand.findIndex((c) => c.type === 'EXPLODING_KITTEN');
    if (extraBombIdx !== -1) {
      const [extraBomb] = player.hand.splice(extraBombIdx, 1);
      this.handleDrawnBomb(player, extraBomb, 'từ lá Trả Giá');
      return { ok: true };
    }

    this.advanceAfterSafeDraw(player);
    this.emitState();
    return { ok: true };
  }

  public alterFutureConfirm(
    playerId: string,
    orderedCardIds: string[],
    isAuto = false
  ): { ok: boolean; error?: string } {
    const inter = this.interaction;
    if (!inter || inter.type !== 'ALTER_FUTURE' || inter.playerId !== playerId) {
      return { ok: false, error: 'Không phải lúc Thao túng!' };
    }
    const count = inter.cards.length;
    if (orderedCardIds.length !== count) {
      return { ok: false, error: 'Danh sách lá bài không hợp lệ!' };
    }
    const originalMap = new Map(inter.cards.map((c) => [c.id, c]));
    const seen = new Set<string>();
    const reordered: CardInstance[] = [];
    for (const id of orderedCardIds) {
      if (seen.has(id) || !originalMap.has(id)) {
        return { ok: false, error: 'Thứ tự lá bài không hợp lệ!' };
      }
      seen.add(id);
      reordered.push(originalMap.get(id)!);
    }

    this.clearInteractionTimer();
    for (let i = 0; i < count; i++) {
      this.deck[i] = reordered[i];
    }
    this.clearBotMemory();
    const player = this.getPlayer(playerId);
    if (this.isBotControlled(player)) {
      this.botKnownTopCards.set(
        playerId,
        reordered.map((c) => c.type)
      );
    }
    this.interaction = null;
    this.addLog(
      isAuto
        ? `⏰ Hết 15s — giữ nguyên thứ tự ${count} lá trên đỉnh sấp bài.`
        : `✨ ${player?.name ?? 'Người chơi'} đã sắp xếp lại ${count} lá trên đỉnh sấp bài!`,
      'expansion'
    );
    this.resetTurnTimer();
    this.emitState();
    return { ok: true };
  }

  public drawRandomPick(playerId: string, position: number): { ok: boolean; error?: string } {
    const inter = this.interaction;
    if (!inter || inter.type !== 'DRAW_RANDOM' || inter.playerId !== playerId) {
      return { ok: false, error: 'Không phải lúc Bốc Ngẫu Nhiên!' };
    }
    const player = this.getPlayer(playerId);
    if (!player) return { ok: false, error: 'Người chơi không tồn tại!' };
    const pos = Math.max(0, Math.min(this.deck.length - 1, Math.floor(position)));
    this.interaction = null;
    this.performDraw(player, pos, `ở vị trí #${pos + 1}`);
    return { ok: true };
  }

  public bargainPick(
    playerId: string,
    cardId: string,
    isAuto = false
  ): { ok: boolean; error?: string } {
    const inter = this.interaction;
    if (!inter || inter.type !== 'BARGAIN_PICK' || inter.playerId !== playerId) {
      return { ok: false, error: 'Không phải lúc chọn bài Trả Giá!' };
    }
    const player = this.getPlayer(playerId);
    if (!player || !player.alive) {
      this.clearInteractionTimer();
      this.interaction = null;
      this.resetTurnTimer();
      this.emitState();
      return { ok: false, error: 'Người chơi không hợp lệ!' };
    }

    const idx = player.hand.findIndex((c) => c.id === cardId);
    if (idx === -1) {
      return { ok: false, error: 'Lá bài bạn chọn không có trên tay!' };
    }

    this.clearInteractionTimer();
    const [chosenCard] = player.hand.splice(idx, 1);
    chosenCard.locked = false;

    const insertWindowSec = 15;
    this.interaction = {
      type: 'BARGAIN_INSERT',
      playerId: player.playerId,
      chosenCard,
      deckSize: this.deck.length,
      endsAt: Date.now() + insertWindowSec * 1000,
      durationSeconds: insertWindowSec,
    };

    if (!this.isBotControlled(player)) {
      this.interactionTimer = setTimeout(() => {
        this.bargainInsert(player.playerId, 0, true);
      }, insertWindowSec * 1000);
    }

    this.addLog(
      isAuto
        ? `⏰ Hết 8s — hệ thống tự chọn 1 lá trên tay ${player.name}. Đang chọn vị trí nhét vào sấp bài (15s)...`
        : `⚖️ ${player.name} đã chọn 1 lá — đang chọn vị trí nhét vào sấp bài (15s)...`,
      'expansion'
    );
    this.emitState();
    return { ok: true };
  }

  public bargainInsert(
    playerId: string,
    position: number,
    isAuto = false
  ): { ok: boolean; error?: string } {
    const inter = this.interaction;
    if (!inter || inter.type !== 'BARGAIN_INSERT' || inter.playerId !== playerId) {
      return { ok: false, error: 'Không phải lúc nhét bài Trả Giá vào sấp!' };
    }
    const player = this.getPlayer(playerId);
    if (!player || !player.alive) {
      this.clearInteractionTimer();
      this.interaction = null;
      this.resetTurnTimer();
      this.emitState();
      return { ok: false, error: 'Người chơi không hợp lệ!' };
    }

    this.clearInteractionTimer();
    const pos = Math.max(0, Math.min(this.deck.length, Math.floor(position)));
    if (inter.chosenCard) {
      this.deck.splice(pos, 0, inter.chosenCard);
    }
    this.clearBotMemory();
    this.interaction = null;

    // Secret face-down return flight into draw pile (never leaks if a bomb was slipped back!)
    this.emitAnim({
      kind: 'RETURN_CARD',
      playerId: player.playerId,
      count: 1,
    });
    this.emitSfx('card_play');

    this.addLog(
      isAuto
        ? `⏰ Hết 15s — lá bài Trả Giá của ${player.name} tự động nhét vào vị trí đầu tiên trên sấp bài!`
        : `⚖️ ${player.name} đã lén nhét 1 lá bài trở lại vào sấp bài.`,
      'expansion'
    );

    // If player still has an Exploding Kitten in hand (e.g. drew 2 bombs or chose not to return the bomb),
    // treat that remaining bomb as a normal Exploding Kitten draw!
    const remainingBombIdx = player.hand.findIndex((c) => c.type === 'EXPLODING_KITTEN');
    if (remainingBombIdx !== -1) {
      const [remainingBomb] = player.hand.splice(remainingBombIdx, 1);
      this.handleDrawnBomb(player, remainingBomb, 'từ lá Trả Giá');
      return { ok: true };
    }

    this.advanceAfterSafeDraw(player);
    this.emitState();
    return { ok: true };
  }

  public discardPick(
    playerId: string,
    cardId: string,
    isAuto = false
  ): { ok: boolean; error?: string } {
    const inter = this.interaction;
    if (!inter || inter.type !== 'DISCARD_PICK' || inter.playerId !== playerId) {
      return { ok: false, error: 'Không phải lúc chọn bài từ sấp bài bỏ!' };
    }
    const actor = this.getPlayer(playerId);
    if (!actor || !actor.alive) {
      this.clearInteractionTimer();
      this.interaction = null;
      this.resetTurnTimer();
      this.emitState();
      return { ok: false, error: 'Người chơi không hợp lệ!' };
    }
    const allowed = inter.discardCards.some((c) => c.id === cardId);
    if (!allowed) {
      return { ok: false, error: 'Lá bài này không hợp lệ để chọn!' };
    }
    const idx = this.discardPile.findIndex((c) => c.id === cardId);
    if (idx === -1) {
      this.clearInteractionTimer();
      this.interaction = null;
      this.resetTurnTimer();
      this.emitState();
      return { ok: false, error: 'Không tìm thấy lá bài trong sấp bỏ!' };
    }

    this.clearInteractionTimer();
    const [taken] = this.discardPile.splice(idx, 1);
    delete taken.angle;
    delete taken.offsetX;
    delete taken.offsetY;
    delete taken.copiedType;
    delete taken.playedByName;
    taken.locked = false;

    actor.hand = sortHandCards([...actor.hand, taken]);
    this.interaction = null;
    this.addLog(
      isAuto
        ? `⏰ Hết 20s — tự động chọn lá [${getCardDef(taken.type).name}] từ sấp bài bỏ cho ${actor.name}!`
        : `🌟 ${actor.name} đã lấy lại lá [${getCardDef(taken.type).name}] từ sấp bài bỏ!`,
      'success'
    );
    this.emitSfx('steal');
    this.resetTurnTimer();
    this.emitState();
    return { ok: true };
  }

  public dismissPeek(playerId: string): void {
    const player = this.getPlayer(playerId);
    if (!player) return;
    player.peekData = null;
    this.callbacks.onStateChange(this.roomCode);
  }

  public broadcastHoverTarget(playerId: string, targetId: string | null, label?: string): void {
    if (this.status !== 'PLAYING' || this.currentTurnPlayerId !== playerId) return;
    if (!targetId) {
      if (this.activeArrow?.fromId === playerId && this.activeArrow.label.startsWith('Nhắm:')) {
        this.activeArrow = null;
        this.callbacks.onStateChange(this.roomCode);
      }
      return;
    }
    const target = this.getPlayer(targetId);
    if (!target || !target.alive || target.playerId === playerId) return;
    this.showArrow(playerId, targetId, label ? `Nhắm: ${label}` : 'Đang nhắm...', '#facc15', 1800);
    this.callbacks.onStateChange(this.roomCode);
  }

  public getViewFor(playerId: string): GameView {
    const me = this.getPlayer(playerId);
    const publicPlayers: PublicPlayer[] = this.players.map((p) => ({
      playerId: p.playerId,
      name: p.name,
      avatarId: p.avatarId,
      isBot: p.isBot,
      botTakeover: p.botTakeover,
      isHost: p.playerId === this.hostId,
      connected: p.connected,
      alive: p.alive,
      cardCount: p.hand.length,
      lockedCount: p.hand.filter((c) => c.locked).length,
      lockedCardIds: p.hand.filter((c) => c.locked).map((c) => c.id),
      seat: p.seat,
    }));

    let visibleInteraction: InteractionPrompt | null = null;
    if (this.interaction) {
      if (this.interaction.playerId === playerId) {
        visibleInteraction = this.interaction;
      } else if (this.interaction.type === 'ALTER_FUTURE') {
        visibleInteraction = {
          ...this.interaction,
          cards: [],
        };
      } else if (this.interaction.type === 'FAVOR_GIVE') {
        visibleInteraction = {
          ...this.interaction,
          availableCardIds: [],
        };
      } else if (this.interaction.type === 'BARGAIN_PICK') {
        visibleInteraction = {
          ...this.interaction,
          drawnCards: [],
        };
      } else if (this.interaction.type === 'BARGAIN_INSERT') {
        visibleInteraction = {
          ...this.interaction,
          chosenCard: undefined,
        };
      } else if (this.interaction.type === 'DISCARD_PICK') {
        visibleInteraction = {
          ...this.interaction,
          discardCards: [],
        };
      } else {
        visibleInteraction = this.interaction;
      }
    }

    const lastAttacker = this.getPlayer(this.lastAttackerId);
    const winner = this.getPlayer(this.winnerId);

    return {
      roomCode: this.roomCode,
      matchId: this.matchId,
      status: this.status,
      hostId: this.hostId,
      players: publicPlayers,
      myPlayerId: playerId,
      myHand: me ? sortHandCards(me.hand).map((c) => ({ ...c })) : [],
      deckCount: this.deck.length,
      discardPile: this.discardPile.slice(-30).map((c) => ({ ...c })),
      currentTurnPlayerId: this.currentTurnPlayerId,
      turnsRemaining: this.turnsRemaining,
      direction: this.direction,
      turnEndsAt: this.turnEndsAt,
      turnDurationSeconds: this.settings.turnTimeSeconds,
      lastAttackerId: this.lastAttackerId,
      lastAttackerName: lastAttacker?.name ?? null,
      pendingAction: this.pendingAction ? { ...this.pendingAction } : null,
      interaction: visibleInteraction,
      peekData: me?.peekData ?? null,
      activeArrow: this.activeArrow ? { ...this.activeArrow } : null,
      logs: this.logs,
      chatMessages: this.chatMessages.slice(-50),
      winnerId: this.winnerId,
      winnerName: winner?.name ?? null,
      serverTime: Date.now(),
      copyableCardType: this.getCopyableTopType(),
      settings: { ...this.settings },
    };
  }
}
