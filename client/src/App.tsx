import { useEffect, useRef, useState } from 'react';
import type {
  CardAnimEvent,
  CardType,
  ChatMessage,
  EmojiEvent,
  GameView,
  PlayerIdentity,
  RoomSettings,
} from '@meo-no/shared';
import {
  loadIdentity,
  loadLastRoomCode,
  saveIdentity,
  saveLastRoomCode,
} from './lib/identity';
import { getSocket } from './lib/socket';
import { isSfxMuted, playSfx, setSfxMuted } from './lib/sound';
import { getBgmVolume, setBgmTense, setBgmVolume, startBgm } from './lib/bgm';
import { OnboardingModal } from './components/OnboardingModal';
import { LobbyView } from './components/LobbyView';
import { GameTable } from './components/GameTable';
import { RulesDrawer } from './components/RulesDrawer';

function readInviteCodeFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('room');
    if (!raw) return null;
    const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (cleaned.length >= 4) {
      // Remove query param cleanly so future page refreshes don't force rejoining an old invite
      const nextUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
      return cleaned;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function App() {
  const [identity, setIdentity] = useState<PlayerIdentity | null>(() => loadIdentity());
  const [pendingInviteCode, setPendingInviteCode] = useState<string | null>(() =>
    readInviteCodeFromUrl()
  );
  const pendingInviteRef = useRef<string | null>(pendingInviteCode);
  pendingInviteRef.current = pendingInviteCode;
  const [editingProfile, setEditingProfile] = useState(false);
  const [connected, setConnected] = useState(false);
  const [game, setGame] = useState<GameView | null>(null);
  const [animEvents, setAnimEvents] = useState<CardAnimEvent[]>([]);
  const [emojiEvents, setEmojiEvents] = useState<EmojiEvent[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const lastMatchIdRef = useRef<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [muted, setMuted] = useState(() => isSfxMuted());
  const [bgmVolume, setBgmVolumeState] = useState(() => getBgmVolume());
  const [rulesOpen, setRulesOpen] = useState(false);

  // Start BGM cleanly on first user interaction (respecting browser autoplay policy)
  useEffect(() => {
    const unlock = () => {
      if (getBgmVolume() > 0) startBgm();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Dynamically speed up BGM slightly during tense moments (ticking bomb or low draw pile)
  useEffect(() => {
    const tense = Boolean(
      game &&
        game.status === 'PLAYING' &&
        (game.interaction?.type === 'BOMB_DEFUSE' || game.deckCount <= 8)
    );
    setBgmTense(tense);
  }, [game]);

  const handleChangeBgmVolume = (next: number) => {
    setBgmVolumeState(next);
    setBgmVolume(next);
  };

  const showError = (msg: string | undefined, withSound = false) => {
    if (!msg) return;
    if (withSound) playSfx('error');
    setErrorMsg(msg);
  };

  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => {
      setConnected(true);
      const savedId = loadIdentity();
      if (!savedId) return;

      if (pendingInviteRef.current) {
        const code = pendingInviteRef.current;
        pendingInviteRef.current = null;
        setPendingInviteCode(null);
        socket.emit('room:join', { roomCode: code, identity: savedId }, (res) => {
          if (!res.ok) showError(res.error ?? `Không thể vào phòng #${code}`, true);
          else if (res.roomCode) saveLastRoomCode(res.roomCode);
        });
        return;
      }

      const lastRoom = loadLastRoomCode();
      if (lastRoom) {
        socket.emit('room:rejoin', { roomCode: lastRoom, identity: savedId }, (res) => {
          if (!res.ok) {
            saveLastRoomCode(null);
          }
        });
      }
    };

    const onDisconnect = () => setConnected(false);
    const onState = (state: GameView) => {
      if (lastMatchIdRef.current !== state.matchId) {
        lastMatchIdRef.current = state.matchId;
        // Flush all previous-match animation & emoji queues immediately when a new match starts
        setAnimEvents([]);
        setEmojiEvents([]);
      }
      setGame(state);
      if (state.chatMessages) {
        setChatMessages((prev) => {
          const map = new Map<string, ChatMessage>();
          for (const m of prev) map.set(m.id, m);
          for (const m of state.chatMessages) map.set(m.id, m);
          return Array.from(map.values())
            .sort((a, b) => a.timestamp - b.timestamp)
            .slice(-50);
        });
      }
      saveLastRoomCode(state.roomCode);
    };
    const onError = (msg: string) => showError(msg, true);
    const onSfx = (sfx: Parameters<typeof playSfx>[0], intensity?: number) =>
      playSfx(sfx, intensity);
    const onAnim = (anim: CardAnimEvent) =>
      setAnimEvents((prev) => [...prev.slice(-11), anim]);
    const onEmoji = (ev: EmojiEvent) =>
      setEmojiEvents((prev) => [...prev.slice(-11), ev]);
    const onChat = (msg: ChatMessage) =>
      setChatMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev.slice(-49), msg];
      });

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('game:state', onState);
    socket.on('game:error', onError);
    socket.on('game:sfx', onSfx);
    socket.on('game:anim', onAnim);
    socket.on('game:emoji', onEmoji);
    socket.on('game:chat', onChat);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('game:state', onState);
      socket.off('game:error', onError);
      socket.off('game:sfx', onSfx);
      socket.off('game:anim', onAnim);
      socket.off('game:emoji', onEmoji);
      socket.off('game:chat', onChat);
    };
  }, []);

  const handleSaveIdentity = (name: string, avatarId: string) => {
    const saved = saveIdentity(name, avatarId, identity?.playerId);
    setIdentity(saved);
    setEditingProfile(false);
    if (game) {
      getSocket().emit('room:updateIdentity', saved);
      return;
    }
    if (pendingInviteCode && connected) {
      const code = pendingInviteCode;
      setPendingInviteCode(null);
      getSocket().emit('room:join', { roomCode: code, identity: saved }, (res) => {
        if (!res.ok) showError(res.error ?? `Không thể vào phòng #${code}`, true);
        else if (res.roomCode) saveLastRoomCode(res.roomCode);
      });
    }
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
  };

  const handleCreateRoom = (initialSettings?: Partial<RoomSettings>) => {
    if (!identity) return;
    setErrorMsg(null);
    getSocket().emit('room:create', { identity, settings: initialSettings }, (res) => {
      if (!res.ok) showError(res.error, true);
      else if (res.roomCode) saveLastRoomCode(res.roomCode);
    });
  };

  const handleQuickPlayWithBots = (botCount: number, autoStart = false) => {
    if (!identity) return;
    const clampedBots = Math.max(1, Math.min(4, botCount));
    setErrorMsg(null);
    const socket = getSocket();
    socket.emit(
      'room:create',
      { identity, settings: { maxPlayers: Math.max(2, clampedBots + 1) } },
      (res) => {
        if (!res.ok) {
          showError(res.error, true);
          return;
        }
        if (res.roomCode) saveLastRoomCode(res.roomCode);
        const addNext = (remaining: number) => {
          if (remaining <= 0) {
            if (autoStart) {
              socket.emit('game:start', (startRes) => {
                if (!startRes.ok) showError(startRes.error, true);
              });
            }
            return;
          }
          socket.emit('room:addBot', (botRes) => {
            if (!botRes.ok) {
              showError(botRes.error, true);
              return;
            }
            addNext(remaining - 1);
          });
        };
        addNext(clampedBots);
      }
    );
  };

  const handleJoinRoom = (roomCode: string) => {
    if (!identity) return;
    setErrorMsg(null);
    getSocket().emit('room:join', { roomCode, identity }, (res) => {
      if (!res.ok) showError(res.error, true);
      else if (res.roomCode) saveLastRoomCode(res.roomCode);
    });
  };

  const handleLeaveRoom = () => {
    saveLastRoomCode(null);
    lastMatchIdRef.current = null;
    setAnimEvents([]);
    setEmojiEvents([]);
    setChatMessages([]);
    setErrorMsg(null);
    getSocket().emit('room:leave', () => {
      setGame(null);
    });
  };

  const handleAddBot = () => {
    setErrorMsg(null);
    getSocket().emit('room:addBot', (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleRemoveBot = (botId: string) => {
    getSocket().emit('room:removeBot', botId, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleUpdateSettings = (partial: Partial<RoomSettings>) => {
    getSocket().emit('room:updateSettings', partial);
  };

  const handleStartGame = () => {
    setErrorMsg(null);
    setAnimEvents([]);
    setEmojiEvents([]);
    getSocket().emit('game:start', (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleRestartGame = () => {
    setErrorMsg(null);
    setAnimEvents([]);
    setEmojiEvents([]);
    getSocket().emit('game:restart', (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handlePlayCards = (cardIds: string[], targetId?: string, guessType?: CardType) => {
    setErrorMsg(null);
    getSocket().emit('game:playCards', { cardIds, targetId, guessType }, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleDrawCard = () => {
    setErrorMsg(null);
    getSocket().emit('game:drawCard', (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleNope = () => {
    getSocket().emit('game:nope', (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleCounter = () => {
    getSocket().emit('game:counter', (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleFavorGive = (cardId: string) => {
    getSocket().emit('game:favorGive', cardId, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleUseDefuse = () => {
    getSocket().emit('game:useDefuse', (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleDefuseInsert = (pos: number) => {
    getSocket().emit('game:defuseInsert', pos, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleAlterFutureConfirm = (orderedIds: string[]) => {
    getSocket().emit('game:alterFutureConfirm', orderedIds, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleDrawRandomPick = (pos: number) => {
    getSocket().emit('game:drawRandomPick', pos, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleBargainPick = (cardId: string) => {
    getSocket().emit('game:bargainPick', cardId, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleBargainInsert = (pos: number) => {
    getSocket().emit('game:bargainInsert', pos, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleDiscardPick = (cardId: string) => {
    getSocket().emit('game:discardPick', cardId, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleDismissPeek = () => {
    getSocket().emit('game:dismissPeek');
  };

  const handleHoverTarget = (targetId: string | null, label?: string) => {
    getSocket().emit('game:hoverTarget', { targetId, label });
  };

  const handleSendEmoji = (emoji: string) => {
    getSocket().emit('game:emoji', emoji);
  };

  const handleSendChat = (text: string) => {
    getSocket().emit('game:chat', text, (res) => {
      if (!res.ok) showError(res.error, true);
    });
  };

  const handleSetAfk = (afk: boolean) => {
    getSocket().emit('game:setAfk', afk, (res) => {
      if (res && !res.ok) showError(res.error, true);
    });
  };

  return (
    <>
      {!identity ? (
        <div className="min-h-screen table-felt">
          <OnboardingModal
            inviteRoomCode={pendingInviteCode}
            onSubmit={handleSaveIdentity}
          />
        </div>
      ) : game && game.status !== 'LOBBY' ? (
        <GameTable
          key={game.matchId}
          game={game}
          animEvents={animEvents}
          emojiEvents={emojiEvents}
          chatMessages={chatMessages}
          errorMsg={errorMsg}
          muted={muted}
          bgmVolume={bgmVolume}
          onToggleMute={handleToggleMute}
          onChangeBgmVolume={handleChangeBgmVolume}
          onOpenRules={() => setRulesOpen(true)}
          onLeaveRoom={handleLeaveRoom}
          onRestartGame={handleRestartGame}
          onPlayCards={handlePlayCards}
          onDrawCard={handleDrawCard}
          onNope={handleNope}
          onCounter={handleCounter}
          onFavorGive={handleFavorGive}
          onUseDefuse={handleUseDefuse}
          onDefuseInsert={handleDefuseInsert}
          onAlterFutureConfirm={handleAlterFutureConfirm}
          onDrawRandomPick={handleDrawRandomPick}
          onBargainPick={handleBargainPick}
          onBargainInsert={handleBargainInsert}
          onDiscardPick={handleDiscardPick}
          onDismissPeek={handleDismissPeek}
          onHoverTarget={handleHoverTarget}
          onSendEmoji={handleSendEmoji}
          onSendChat={handleSendChat}
          onSetAfk={handleSetAfk}
          onLocalError={(msg) => setErrorMsg(msg)}
          onClearError={() => setErrorMsg(null)}
        />
      ) : (
        <LobbyView
          identity={identity}
          game={game}
          connected={connected}
          errorMsg={errorMsg}
          muted={muted}
          bgmVolume={bgmVolume}
          onToggleMute={handleToggleMute}
          onChangeBgmVolume={handleChangeBgmVolume}
          onEditProfile={() => setEditingProfile(true)}
          onOpenRules={() => setRulesOpen(true)}
          onCreateRoom={handleCreateRoom}
          onQuickPlayWithBots={handleQuickPlayWithBots}
          onJoinRoom={handleJoinRoom}
          onLeaveRoom={handleLeaveRoom}
          onAddBot={handleAddBot}
          onRemoveBot={handleRemoveBot}
          onUpdateSettings={handleUpdateSettings}
          onStartGame={handleStartGame}
        />
      )}

      {editingProfile && identity && (
        <OnboardingModal
          initial={identity}
          isEditing
          onSubmit={handleSaveIdentity}
          onCancel={() => setEditingProfile(false)}
        />
      )}

      <RulesDrawer open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </>
  );
}
export default App;
