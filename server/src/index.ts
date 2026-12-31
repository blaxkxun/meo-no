import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import {
  canPlayerPlayCounter,
  canPlayerPlayNope,
  type CardAnimEvent,
  type ChatMessage,
  type ClientToServerEvents,
  type EmojiEvent,
  type ServerToClientEvents,
  type SfxEvent,
} from '@meo-no/shared';
import { RoomManager, sanitizeIdentity } from './roomManager';
import { runBotStep } from './botAi';

const PORT = Number(process.env.PORT ?? 3001);
const ALLOWED_ORIGINS = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  : true;

const app = express();

app.use(cors({ origin: ALLOWED_ORIGINS }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'meo-no-server', time: Date.now() });
});

// Serve production frontend build if it exists
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const httpServer = http.createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST'],
  },
});

const botTimers = new Map<string, NodeJS.Timeout>();

function broadcastRoomState(roomCode: string): void {
  const room = roomManager.getByRoomCode(roomCode);
  if (!room) return;
  for (const player of room.players) {
    if (!player.isBot && player.socketId) {
      io.to(player.socketId).emit('game:state', room.getViewFor(player.playerId));
    }
  }
}

function broadcastSfx(
  roomCode: string,
  sfx: SfxEvent,
  targetPlayerId?: string,
  intensity?: number
): void {
  const room = roomManager.getByRoomCode(roomCode);
  if (!room) return;
  if (targetPlayerId) {
    const p = room.getPlayer(targetPlayerId);
    if (p?.socketId) {
      io.to(p.socketId).emit('game:sfx', sfx, intensity);
    }
    return;
  }
  for (const p of room.players) {
    if (!p.isBot && p.socketId) {
      io.to(p.socketId).emit('game:sfx', sfx, intensity);
    }
  }
}

function broadcastAnim(roomCode: string, anim: CardAnimEvent): void {
  const room = roomManager.getByRoomCode(roomCode);
  if (!room) return;
  for (const p of room.players) {
    if (!p.isBot && p.socketId) {
      io.to(p.socketId).emit('game:anim', anim);
    }
  }
}

function broadcastEmoji(roomCode: string, event: EmojiEvent): void {
  const room = roomManager.getByRoomCode(roomCode);
  if (!room) return;
  for (const p of room.players) {
    if (!p.isBot && p.socketId) {
      io.to(p.socketId).emit('game:emoji', event);
    }
  }
}

function broadcastChat(roomCode: string, message: ChatMessage): void {
  const room = roomManager.getByRoomCode(roomCode);
  if (!room) return;
  for (const p of room.players) {
    if (!p.isBot && p.socketId) {
      io.to(p.socketId).emit('game:chat', message);
    }
  }
}

function scheduleBotTurn(roomCode: string): void {
  if (botTimers.has(roomCode)) return;
  const room = roomManager.getByRoomCode(roomCode);
  if (!room || room.status !== 'PLAYING') return;

  const hasBotPending =
    (room.interaction &&
      room.interaction.type !== 'BOMB_DEFUSE' &&
      room.isBotControlled(room.getPlayer(room.interaction.playerId))) ||
    Boolean(
      room.pendingAction &&
        room
          .getLivingPlayers()
          .some(
            (p) =>
              room.isBotControlled(p) &&
              !room.pendingAction!.passedPlayerIds.includes(p.playerId) &&
              ((canPlayerPlayCounter(room.pendingAction!, p.playerId) &&
                p.hand.some((c) => c.type === 'COUNTER' && !c.locked)) ||
                (canPlayerPlayNope(room.pendingAction!, p.playerId) &&
                  p.hand.some((c) => c.type === 'NOPE' && !c.locked)))
          )
    ) ||
    (!room.interaction &&
      !room.pendingAction &&
      room.isBotControlled(room.getPlayer(room.currentTurnPlayerId)));

  if (!hasBotPending) return;

  const waitForReactionStart = room.pendingAction?.startsAt
    ? Math.max(0, room.pendingAction.startsAt - Date.now())
    : 0;
  const delay = room.pendingAction ? waitForReactionStart + 1100 : 1200;
  const timer = setTimeout(() => {
    botTimers.delete(roomCode);
    const currentRoom = roomManager.getByRoomCode(roomCode);
    if (!currentRoom || currentRoom.status !== 'PLAYING') return;
    runBotStep(currentRoom);
  }, delay);
  botTimers.set(roomCode, timer);
}

const roomManager = new RoomManager({
  onStateChange: broadcastRoomState,
  onSfx: broadcastSfx,
  onAnim: broadcastAnim,
  onEmoji: broadcastEmoji,
  onChat: broadcastChat,
  onScheduleBot: scheduleBotTurn,
});

io.on('connection', (socket) => {
  socket.on('room:create', (payload, cb) => {
    const identity = sanitizeIdentity(payload?.identity);
    if (!identity) {
      cb({ ok: false, error: 'Tên nhân vật không hợp lệ!' });
      return;
    }
    const room = roomManager.createRoom(socket.id, identity, payload?.settings);
    socket.join(room.roomCode);
    cb({ ok: true, roomCode: room.roomCode });
    broadcastRoomState(room.roomCode);
  });

  socket.on('room:join', (payload, cb) => {
    const identity = sanitizeIdentity(payload?.identity);
    if (!identity) {
      cb({ ok: false, error: 'Tên nhân vật không hợp lệ!' });
      return;
    }
    if (!payload?.roomCode || typeof payload.roomCode !== 'string') {
      cb({ ok: false, error: 'Vui lòng nhập mã phòng!' });
      return;
    }
    const res = roomManager.joinRoom(socket.id, payload.roomCode, identity);
    if (!res.ok || !res.room) {
      cb({ ok: false, error: res.error ?? 'Không thể vào phòng!' });
      return;
    }
    socket.join(res.room.roomCode);
    cb({ ok: true, roomCode: res.room.roomCode });
    broadcastRoomState(res.room.roomCode);
  });

  socket.on('room:rejoin', (payload, cb) => {
    const identity = sanitizeIdentity(payload?.identity);
    if (!identity || !payload?.roomCode) {
      cb({ ok: false, error: 'Không thể kết nối lại phòng cũ.' });
      return;
    }
    const res = roomManager.joinRoom(socket.id, payload.roomCode, identity);
    if (!res.ok || !res.room) {
      cb({ ok: false, error: res.error });
      return;
    }
    socket.join(res.room.roomCode);
    cb({ ok: true, roomCode: res.room.roomCode });
    broadcastRoomState(res.room.roomCode);
  });

  socket.on('room:leave', (cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (ctx) {
      const code = ctx.room.roomCode;
      socket.leave(code);
      roomManager.leaveBySocket(socket.id);
      if (!roomManager.getByRoomCode(code)) {
        const pendingBot = botTimers.get(code);
        if (pendingBot) {
          clearTimeout(pendingBot);
          botTimers.delete(code);
        }
      }
    } else {
      roomManager.leaveBySocket(socket.id);
    }
    cb?.();
  });

  socket.on('room:addBot', (cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.addBot(ctx.playerId));
  });

  socket.on('room:removeBot', (botId, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.removeBot(ctx.playerId, botId));
  });

  socket.on('room:updateSettings', (settings) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx || ctx.room.hostId !== ctx.playerId || ctx.room.status !== 'LOBBY') return;
    ctx.room.applySettings(settings);
    broadcastRoomState(ctx.room.roomCode);
  });

  socket.on('room:updateIdentity', (raw) => {
    const identity = sanitizeIdentity(raw);
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!identity || !ctx || identity.playerId !== ctx.playerId) return;
    ctx.room.updateIdentity(identity);
  });

  socket.on('game:start', (cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.startGame(ctx.playerId));
  });

  socket.on('game:restart', (cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.startGame(ctx.playerId));
  });

  socket.on('game:playCards', (payload, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.playCards(ctx.playerId, payload));
  });

  socket.on('game:drawCard', (cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.drawCard(ctx.playerId));
  });

  socket.on('game:nope', (cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.playNope(ctx.playerId));
  });

  socket.on('game:counter', (cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.playCounter(ctx.playerId));
  });

  socket.on('game:passNope', () => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return;
    ctx.room.passNope(ctx.playerId);
  });

  socket.on('game:favorGive', (cardId, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.favorGive(ctx.playerId, cardId));
  });

  socket.on('game:useDefuse', (cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.useDefuse(ctx.playerId));
  });

  socket.on('game:defuseInsert', (position, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.defuseInsert(ctx.playerId, position));
  });

  socket.on('game:alterFutureConfirm', (orderedIds, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.alterFutureConfirm(ctx.playerId, orderedIds));
  });

  socket.on('game:drawRandomPick', (position, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.drawRandomPick(ctx.playerId, position));
  });

  socket.on('game:bargainPick', (cardId, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.bargainPick(ctx.playerId, cardId));
  });

  socket.on('game:bargainInsert', (position, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.bargainInsert(ctx.playerId, position));
  });

  socket.on('game:discardPick', (cardId, cb) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return cb({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    cb(ctx.room.discardPick(ctx.playerId, cardId));
  });

  socket.on('game:dismissPeek', () => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return;
    ctx.room.dismissPeek(ctx.playerId);
  });

  socket.on('game:hoverTarget', (payload) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return;
    ctx.room.broadcastHoverTarget(ctx.playerId, payload?.targetId ?? null, payload?.label);
  });

  socket.on('game:emoji', (emoji) => {
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx || typeof emoji !== 'string') return;
    ctx.room.sendEmoji(ctx.playerId, emoji);
  });

  socket.on('game:chat', (text, cb) => {
    const reply = typeof cb === 'function' ? cb : () => undefined;
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return reply({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    reply(ctx.room.sendChat(ctx.playerId, text));
  });

  socket.on('game:setAfk', (afk, cb) => {
    const reply = typeof cb === 'function' ? cb : () => undefined;
    const ctx = roomManager.getContextBySocket(socket.id);
    if (!ctx) return reply({ ok: false, error: 'Bạn chưa ở trong phòng nào!' });
    reply(ctx.room.setPlayerAfk(ctx.playerId, Boolean(afk), afk ? 'rời máy' : undefined));
  });

  socket.on('disconnect', () => {
    roomManager.detachSocket(socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Meo-No Server đang chạy tại http://localhost:${PORT}`);
});
