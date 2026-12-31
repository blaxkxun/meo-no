import { useMemo, useState } from 'react';
import {
  Bot,
  Check,
  Clock,
  Crown,
  Edit3,
  HelpCircle,
  Layers,
  Link2,
  LogOut,
  Play,
  Plus,
  Shield,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  AVATAR_OPTIONS,
  CARD_DEFINITIONS,
  EXPANSION_CARD_TYPES,
  getDeckCountForPlayers,
  type CardType,
  type GameView,
  type PlayerIdentity,
  type RoomSettings,
} from '@meo-no/shared';
import { CardBack, PlayingCard } from './PlayingCard';
import { PixelAvatar } from './PixelAvatar';
import { BgmVolumeControl } from './BgmVolumeControl';

interface LobbyViewProps {
  identity: PlayerIdentity;
  game: GameView | null;
  connected: boolean;
  errorMsg: string | null;
  muted: boolean;
  bgmVolume: number;
  onToggleMute: () => void;
  onChangeBgmVolume: (next: number) => void;
  onEditProfile: () => void;
  onOpenRules: () => void;
  onCreateRoom: (settings?: Partial<RoomSettings>) => void;
  onQuickPlayWithBots: (botCount: number, autoStart?: boolean) => void;
  onJoinRoom: (code: string) => void;
  onLeaveRoom: () => void;
  onAddBot: () => void;
  onRemoveBot: (botId: string) => void;
  onUpdateSettings: (partial: Partial<RoomSettings>) => void;
  onStartGame: () => void;
}

/**
 * Extracts a 4-6 char room code whether the user typed a raw code ("AB12C")
 * OR pasted a full invite link ("https://example.com/?room=AB12C").
 */
function parseRoomCodeInput(raw: string): string {
  const trimmed = raw.trim();
  const urlMatch = trimmed.match(/[?&]room=([A-Za-z0-9]{4,6})/i);
  if (urlMatch) return urlMatch[1].toUpperCase();
  return trimmed.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

/**
 * Estimates the starting draw-pile size and key card counts for live smart preview.
 */
function estimateDeckSummary(playerCount: number, includeExpansion: boolean) {
  const n = Math.max(2, playerCount);
  let pool = 0;
  for (const type of Object.keys(CARD_DEFINITIONS) as CardType[]) {
    if (type === 'EXPLODING_KITTEN' || type === 'DEFUSE') continue;
    if (!includeExpansion && EXPANSION_CARD_TYPES.includes(type)) continue;
    pool += getDeckCountForPlayers(type, n);
  }
  const dealt = n * 7;
  const bombs = getDeckCountForPlayers('EXPLODING_KITTEN', n);
  const totalDefuse = getDeckCountForPlayers('DEFUSE', n);
  const extraDefuse = Math.max(0, totalDefuse - n);
  const drawPileSize = Math.max(0, pool - dealt + bombs + extraDefuse);
  return {
    drawPileSize,
    bombs,
    totalDefuse,
    seeFuture: getDeckCountForPlayers('SEE_FUTURE', n),
    shortFuture: includeExpansion ? getDeckCountForPlayers('SHORT_FUTURE', n) : 0,
  };
}

export function LobbyView({
  identity,
  game,
  connected,
  errorMsg,
  muted,
  bgmVolume,
  onToggleMute,
  onChangeBgmVolume,
  onEditProfile,
  onOpenRules,
  onCreateRoom,
  onQuickPlayWithBots,
  onJoinRoom,
  onLeaveRoom,
  onAddBot,
  onRemoveBot,
  onUpdateSettings,
  onStartGame,
}: LobbyViewProps) {
  const [joinInput, setJoinInput] = useState('');
  const [quickBotCount, setQuickBotCount] = useState(3);
  const [copiedLink, setCopiedLink] = useState(false);

  const myAvatar = AVATAR_OPTIONS.find((a) => a.id === identity.avatarId) ?? AVATAR_OPTIONS[0];
  const isHost = game ? game.hostId === game.myPlayerId : false;
  const parsedJoinCode = useMemo(() => parseRoomCodeInput(joinInput), [joinInput]);

  const shareUrl = useMemo(() => {
    if (!game || typeof window === 'undefined') return '';
    return `${window.location.origin}${window.location.pathname}?room=${game.roomCode}`;
  }, [game]);

  const deckPreview = useMemo(() => {
    if (!game) return null;
    return estimateDeckSummary(game.players.length, game.settings.includeExpansion);
  }, [game]);

  const handleCopyInviteLink = () => {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl).catch(() => undefined);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="min-h-screen table-felt flex flex-col">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#100b17]/85 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 font-display text-lg text-white border-2 border-black shadow-[2px_2px_0_#000]">
            MN
          </div>
          <div>
            <div className="font-display text-lg sm:text-xl tracking-wide text-amber-100 leading-none">
              Board game thử nghiệm nội bộ
            </div>
            <div className="text-[11px] font-semibold text-amber-200/70 flex items-center gap-1.5 mt-0.5">
              <span
                className={`inline-block h-2 w-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`}
              />
              {connected ? 'Mèo Nổ • Sẵn sàng kết nối' : 'Đang kết nối máy chủ...'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenRules}
            className="pixel-btn flex items-center gap-1.5 bg-zinc-800 px-3 py-1.5 text-xs font-bold text-amber-100 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Luật chơi & Mở rộng</span>
          </button>

          <BgmVolumeControl volume={bgmVolume} onChange={onChangeBgmVolume} />

          <button
            onClick={onToggleMute}
            title={muted ? 'Bật hiệu ứng âm thanh (SFX)' : 'Tắt hiệu ứng âm thanh (SFX)'}
            className="pixel-btn flex h-8 w-8 items-center justify-center bg-zinc-800 text-amber-100 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onEditProfile}
            className="flex items-center gap-2 rounded-xl border-2 border-amber-300/35 bg-black/45 pl-1.5 pr-3 py-1 hover:bg-black/65 transition cursor-pointer"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-black p-0.5"
              style={{ backgroundColor: myAvatar.bg }}
            >
              <PixelAvatar avatarId={myAvatar.id} className="w-7 h-7" />
            </span>
            <span className="text-xs font-bold text-amber-50 max-w-[110px] truncate">
              {identity.name}
            </span>
            <Edit3 className="w-3.5 h-3.5 text-amber-300/80" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        {!game ? (
          /* === SMART HOME / CREATE OR JOIN VIEW === */
          <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-center">
            {/* Hero Visual & Legendary Showcase */}
            <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3.5 py-1 text-xs font-extrabold text-amber-300 ring-1 ring-amber-300/35 mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                Tiêu Chuẩn + {EXPANSION_CARD_TYPES.length} Lá Mở Rộng Việt Hóa
              </span>
              <h1 className="font-display text-3xl sm:text-5xl text-amber-50 leading-tight drop-shadow-[0_4px_0_rgba(0,0,0,0.65)]">
                Board game
                <span className="block bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">
                  thử nghiệm nội bộ
                </span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-amber-100/75 max-w-md leading-relaxed">
                Tạo phòng gửi <strong>link mời trực tiếp</strong> cho bạn bè bấm vào là chơi ngay,
                hoặc đấu trí cùng <strong>Bot AI thông minh</strong> chỉ với 1 chạm!
              </p>

              {/* Legendary Card Fan Showcase */}
              <div className="mt-8 flex items-center justify-center lg:justify-start -space-x-6 pl-2">
                <div className="-rotate-12 hover:-translate-y-4 transition-transform duration-200">
                  <PlayingCard type="BARGAIN" size="sm" showHint={false} />
                </div>
                <div className="-rotate-4 hover:-translate-y-4 transition-transform duration-200 z-10">
                  <PlayingCard type="EXPLODING_KITTEN" size="sm" showHint={false} />
                </div>
                <div className="rotate-2 hover:-translate-y-4 transition-transform duration-200 z-20">
                  <PlayingCard type="SUPER_CAT" size="sm" showHint={false} />
                </div>
                <div className="rotate-10 hover:-translate-y-4 transition-transform duration-200 z-10">
                  <PlayingCard type="ALTER_FUTURE" size="sm" showHint={false} />
                </div>
                <div className="rotate-[18deg] hover:-translate-y-4 transition-transform duration-200">
                  <PlayingCard type="COPIES" size="sm" showHint={false} />
                </div>
              </div>
            </div>

            {/* Smart Room Creation & Join Console */}
            <div className="lg:col-span-6 pixel-panel bg-[#171124]/92 backdrop-blur-xl p-6 sm:p-7 space-y-5">
              {/* Section 1: Create Multiplayer Room */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    Chơi cùng bạn bè
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-300">
                    Mời bằng link 1 chạm
                  </span>
                </div>
                <button
                  onClick={() => onCreateRoom()}
                  disabled={!connected}
                  className="pixel-btn w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 py-3.5 text-base font-black text-white disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                  Tạo phòng chơi mới
                </button>
              </div>

              {/* Section 2: Smart 1-Click Solo vs Bots */}
              <div className="rounded-2xl border border-cyan-400/25 bg-cyan-950/25 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-extrabold text-cyan-200">
                    <Bot className="w-4 h-4 text-cyan-400" />
                    Chơi nhanh với Bot AI
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setQuickBotCount(cnt)}
                        className={[
                          'rounded-lg px-2.5 py-1 text-[11px] font-extrabold border transition cursor-pointer',
                          quickBotCount === cnt
                            ? 'bg-cyan-400 text-zinc-950 border-black'
                            : 'bg-black/40 text-cyan-200/80 border-white/10 hover:bg-white/10',
                        ].join(' ')}
                      >
                        {cnt} Bot
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!connected}
                    onClick={() => onQuickPlayWithBots(quickBotCount, true)}
                    className="pixel-btn flex items-center justify-center gap-1.5 bg-cyan-400 py-2.5 text-xs sm:text-sm font-black text-zinc-950 disabled:opacity-50 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    Vào trận ngay!
                  </button>
                  <button
                    type="button"
                    disabled={!connected}
                    onClick={() => onQuickPlayWithBots(quickBotCount, false)}
                    className="pixel-btn flex items-center justify-center gap-1.5 bg-zinc-800 py-2.5 text-xs sm:text-sm font-bold text-cyan-100 disabled:opacity-50 cursor-pointer"
                  >
                    Tạo phòng + {quickBotCount} Bot
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-amber-100/40">
                <div className="h-px flex-1 bg-white/10" />
                hoặc vào phòng bằng link / mã
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {/* Section 3: Smart Join Input (accepts pasted URL OR raw code) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (parsedJoinCode.length >= 4) {
                    onJoinRoom(parsedJoinCode);
                  }
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value)}
                    placeholder="Dán link mời hoặc nhập mã (VD: AB12C)"
                    className="w-full rounded-xl border-2 border-white/15 bg-black/45 px-3.5 py-2.5 text-sm font-bold text-amber-100 placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none"
                  />
                  {joinInput.includes('room=') && parsedJoinCode.length >= 4 && (
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-emerald-500/25 px-2 py-0.5 text-[10px] font-black text-emerald-300 border border-emerald-400/40">
                      #{parsedJoinCode}
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={!connected || parsedJoinCode.length < 4}
                  className="pixel-btn bg-amber-400 px-5 py-2.5 text-sm font-black text-zinc-950 disabled:opacity-40 cursor-pointer shrink-0"
                >
                  Vào ngay
                </button>
              </form>

              {errorMsg && (
                <div className="rounded-xl border border-rose-400/40 bg-rose-950/70 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                  {errorMsg}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* === SMART WAITING ROOM (LOBBY) === */
          <div className="w-full max-w-5xl pixel-panel bg-[#171124]/92 backdrop-blur-xl p-5 sm:p-7 space-y-6">
            {/* Top Room Header + Shareable Invite Link Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-300 border border-amber-300/30">
                    Phòng chờ Mèo Nổ
                  </span>
                  <span className="font-display text-2xl sm:text-3xl tracking-widest text-amber-100 leading-none">
                    #{game.roomCode}
                  </span>
                </div>

                {/* Invite Link Box with Copy Room Link button */}
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/45 px-3 py-1.5 max-w-full">
                    <Link2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="text-xs font-semibold text-amber-100/80 truncate max-w-[210px] sm:max-w-[320px] select-all">
                      {shareUrl}
                    </span>
                  </div>
                  <button
                    onClick={handleCopyInviteLink}
                    className={[
                      'pixel-btn flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold cursor-pointer',
                      copiedLink
                        ? 'bg-emerald-400 text-emerald-950'
                        : 'bg-amber-400 text-zinc-950',
                    ].join(' ')}
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                    {copiedLink ? 'Đã chép link phòng!' : 'Sao chép link phòng'}
                  </button>
                </div>
              </div>

              <button
                onClick={onLeaveRoom}
                className="pixel-btn self-start md:self-center flex items-center gap-1.5 bg-red-950 px-3.5 py-2 text-xs font-bold text-rose-200 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Rời phòng
              </button>
            </div>

            {/* 2-Column Smart Lobby Workspace */}
            <div className="grid lg:grid-cols-12 gap-6">
              {/* Left: Players & Interactive Empty Seat Slots */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-extrabold text-amber-100">
                    <Users className="w-4 h-4 text-amber-300" />
                    Ghế ngồi trên bàn ({game.players.length}/{game.settings.maxPlayers})
                  </h2>

                  {isHost && game.players.length < game.settings.maxPlayers && (
                    <button
                      onClick={onAddBot}
                      className="pixel-btn flex items-center gap-1.5 bg-cyan-500/20 px-3 py-1 text-xs font-extrabold text-cyan-200 cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5 text-cyan-300" />
                      + Thêm Bot AI
                    </button>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {game.players.map((p, seatIdx) => {
                    const av = AVATAR_OPTIONS.find((a) => a.id === p.avatarId) ?? AVATAR_OPTIONS[0];
                    const isMe = p.playerId === game.myPlayerId;
                    return (
                      <div
                        key={p.playerId}
                        className={[
                          'flex items-center justify-between rounded-2xl border-2 p-3 transition',
                          isMe
                            ? 'border-amber-300/60 bg-amber-400/12'
                            : 'border-white/10 bg-black/35',
                        ].join(' ')}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative shrink-0">
                            <span
                              className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-black shadow-[2px_2px_0_#000] p-0.5"
                              style={{ backgroundColor: av.bg }}
                            >
                              <PixelAvatar avatarId={av.id} className="w-9 h-9" />
                            </span>
                            <span className="absolute -top-1.5 -left-1.5 rounded bg-zinc-900 px-1 text-[9px] font-black text-amber-200 border border-white/20">
                              #{seatIdx + 1}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-sm text-amber-50 truncate">
                                {p.name}
                              </span>
                              {isMe && (
                                <span className="rounded bg-amber-400/25 px-1.5 py-0.5 text-[9px] font-black text-amber-300">
                                  BẠN
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-100/65 mt-0.5">
                              {p.isHost && (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                  <Crown className="w-3 h-3" /> Chủ phòng
                                </span>
                              )}
                              {p.isBot && (
                                <span className="inline-flex items-center gap-0.5 text-cyan-300">
                                  <Bot className="w-3 h-3" /> Bot AI thông minh
                                </span>
                              )}
                              {!p.isHost && !p.isBot && (
                                <span className={p.connected ? 'text-emerald-400' : 'text-rose-400'}>
                                  {p.connected ? 'Sẵn sàng' : 'Mất kết nối'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {isHost && p.isBot && (
                          <button
                            onClick={() => onRemoveBot(p.playerId)}
                            title="Xóa Bot"
                            className="rounded-lg p-2 text-rose-300 hover:bg-rose-500/20 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {/* Interactive Empty Seat Slots */}
                  {Array.from({
                    length: Math.max(0, game.settings.maxPlayers - game.players.length),
                  }).map((_, emptyIdx) => {
                    const seatNum = game.players.length + emptyIdx + 1;
                    return isHost ? (
                      <button
                        key={`empty_${seatNum}`}
                        type="button"
                        onClick={onAddBot}
                        className="flex items-center justify-between rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.03] p-3 text-left hover:border-cyan-400/50 hover:bg-cyan-500/10 transition cursor-pointer group"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-dashed border-white/25 bg-black/30 text-cyan-300 group-hover:border-cyan-300">
                            <Plus className="w-5 h-5" />
                          </span>
                          <div>
                            <div className="text-xs font-extrabold text-amber-100/75 group-hover:text-cyan-200">
                              Ghế #{seatNum} còn trống
                            </div>
                            <div className="text-[11px] font-semibold text-amber-100/45 group-hover:text-cyan-300/80">
                              Bấm để thêm Bot AI hoặc gửi link mời
                            </div>
                          </div>
                        </div>
                      </button>
                    ) : (
                      <div
                        key={`empty_${seatNum}`}
                        className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-white/10 bg-black/20 p-3 opacity-60"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/40 text-xs font-bold text-white/40">
                          #{seatNum}
                        </span>
                        <div className="text-xs font-semibold text-amber-100/50">
                          Đang chờ người chơi...
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Smart Settings Pills + Live Deck Preview */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-2xl border border-white/10 bg-black/35 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      Cài đặt thông minh
                    </span>
                    {!isHost && (
                      <span className="text-[10px] font-bold text-amber-200/60">
                        Chỉ chủ phòng chỉnh
                      </span>
                    )}
                  </div>

                  {/* Expansion Toggle */}
                  <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 cursor-pointer">
                    <div>
                      <div className="text-xs font-extrabold text-amber-50">
                        Bộ mở rộng ({EXPANSION_CARD_TYPES.length} loại)
                      </div>
                      <div className="text-[10px] text-amber-200/65">
                        Trả Giá, Vua mèo, Phản Đòn, Copy...
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={game.settings.includeExpansion}
                      onChange={(e) => onUpdateSettings({ includeExpansion: e.target.checked })}
                      className="h-4 w-4 accent-amber-400 cursor-pointer"
                    />
                  </label>

                  {/* Max Players Pill Selector */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-100/80">
                      <Users className="w-3.5 h-3.5 text-amber-300" />
                      Số người chơi tối đa
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[2, 3, 4, 5].map((cap) => {
                        const active = game.settings.maxPlayers === cap;
                        const tooSmall = cap < game.players.length;
                        return (
                          <button
                            key={cap}
                            type="button"
                            disabled={!isHost || tooSmall}
                            onClick={() => onUpdateSettings({ maxPlayers: cap })}
                            className={[
                              'rounded-lg py-1.5 text-xs font-extrabold border transition cursor-pointer disabled:opacity-35',
                              active
                                ? 'bg-amber-400 text-zinc-950 border-black'
                                : 'bg-black/40 text-amber-100/80 border-white/10 hover:bg-white/10',
                            ].join(' ')}
                          >
                            {cap} người
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Turn Timer Pills */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-100/80">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      Thời gian mỗi lượt
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[15, 20, 25, 30, 45].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          disabled={!isHost}
                          onClick={() => onUpdateSettings({ turnTimeSeconds: sec })}
                          className={[
                            'rounded-lg py-1.5 text-xs font-extrabold border transition cursor-pointer disabled:opacity-50',
                            game.settings.turnTimeSeconds === sec
                              ? 'bg-emerald-400 text-emerald-950 border-black'
                              : 'bg-black/40 text-amber-100/80 border-white/10 hover:bg-white/10',
                          ].join(' ')}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Nope Reaction Window Pills */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-100/80">
                      <Shield className="w-3.5 h-3.5 text-blue-400" />
                      Cửa sổ phản ứng Nope / Phản Đòn
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[3, 5, 7].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          disabled={!isHost}
                          onClick={() => onUpdateSettings({ nopeWindowSeconds: sec })}
                          className={[
                            'rounded-lg py-1.5 text-xs font-extrabold border transition cursor-pointer disabled:opacity-50',
                            game.settings.nopeWindowSeconds === sec
                              ? 'bg-blue-500 text-white border-black'
                              : 'bg-black/40 text-amber-100/80 border-white/10 hover:bg-white/10',
                          ].join(' ')}
                        >
                          {sec} giây
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Smart Deck Composition Preview */}
                {deckPreview && (
                  <div className="rounded-2xl border border-amber-300/20 bg-amber-950/20 px-4 py-3 flex items-center gap-3">
                    <div className="shrink-0 scale-90">
                      <CardBack size="xs" />
                    </div>
                    <div className="min-w-0 flex-1 text-[11px] text-amber-100/85 space-y-1">
                      <div className="flex items-center gap-1.5 font-extrabold text-amber-300">
                        <Layers className="w-3.5 h-3.5" />
                        Dự kiến sấp bài bốc: ~{deckPreview.drawPileSize} lá
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-amber-100/70 font-semibold">
                        <span>💣 {deckPreview.bombs} Mèo Nổ</span>
                        <span>🛡️ {deckPreview.totalDefuse} Gỡ Bom</span>
                        <span>🔮 {deckPreview.seeFuture} Nhìn TL</span>
                        {deckPreview.shortFuture > 0 && (
                          <span>👁️ {deckPreview.shortFuture} TL Gần</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-950/70 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                {errorMsg}
              </div>
            )}

            {/* Start Action Footer */}
            <div>
              {isHost ? (
                <button
                  onClick={onStartGame}
                  disabled={game.players.length < 2}
                  className="pixel-btn w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-400 py-4 text-base font-black text-emerald-950 disabled:opacity-45 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  {game.players.length < 2
                    ? 'Cần ít nhất 2 người (bấm ghế trống để thêm Bot AI hoặc gửi link phòng!)'
                    : `Bắt đầu trận đấu (${game.players.length} người chơi)!`}
                </button>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/5 py-3.5 text-center text-sm font-bold text-amber-100/75">
                  ⏳ Đang chờ chủ phòng bắt đầu trận đấu...
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
