import crypto from 'node:crypto';
import { AVATAR_OPTIONS, type PlayerIdentity, type RoomSettings } from '@meo-no/shared';
import { MeoNoRoom, type EngineCallbacks } from './gameEngine';

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_TTL_MS = 1000 * 60 * 60 * 3; // 3 hours inactive cleanup

export function sanitizeIdentity(raw: PlayerIdentity): PlayerIdentity | null {
  if (!raw || typeof raw !== 'object') return null;
  const playerId = typeof raw.playerId === 'string' ? raw.playerId.trim().slice(0, 64) : '';
  const name = typeof raw.name === 'string'
    ? raw.name.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 24)
    : '';
  const validAvatars = new Set(AVATAR_OPTIONS.map((a) => a.id));
  const avatarId =
    typeof raw.avatarId === 'string' && validAvatars.has(raw.avatarId)
      ? raw.avatarId
      : AVATAR_OPTIONS[0].id;

  if (!playerId || name.length < 1) return null;
  return { playerId, name, avatarId };
}

export class RoomManager {
  private rooms = new Map<string, MeoNoRoom>();
  private socketToRoom = new Map<string, { roomCode: string; playerId: string }>();
  private callbacks: EngineCallbacks;
  private cleanupTimer: NodeJS.Timeout;

  constructor(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
    this.cleanupTimer = setInterval(() => this.cleanupStaleRooms(), 1000 * 60 * 10);
  }

  public dispose(): void {
    clearInterval(this.cleanupTimer);
    for (const room of this.rooms.values()) {
      room.dispose();
    }
    this.rooms.clear();
  }

  private generateCode(): string {
    for (let attempt = 0; attempt < 20; attempt++) {
      let code = '';
      for (let i = 0; i < 5; i++) {
        code += ROOM_CODE_CHARS[crypto.randomInt(0, ROOM_CODE_CHARS.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  }

  public createRoom(
    socketId: string,
    identity: PlayerIdentity,
    settings?: Partial<RoomSettings>
  ): MeoNoRoom {
    this.detachSocket(socketId);
    const code = this.generateCode();
    const room = new MeoNoRoom(code, identity, socketId, this.callbacks, settings);
    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, { roomCode: code, playerId: identity.playerId });
    return room;
  }

  public joinRoom(
    socketId: string,
    roomCode: string,
    identity: PlayerIdentity
  ): { ok: boolean; room?: MeoNoRoom; error?: string } {
    const normalized = roomCode.trim().toUpperCase();
    const room = this.rooms.get(normalized);
    if (!room) {
      return { ok: false, error: `Không tìm thấy phòng "${normalized}". Hãy kiểm tra lại mã phòng!` };
    }
    const existingLink = this.socketToRoom.get(socketId);
    if (existingLink && existingLink.roomCode !== normalized) {
      this.detachSocket(socketId);
    }
    const res = room.addOrReconnectPlayer(identity, socketId);
    if (!res.ok) return res;
    this.socketToRoom.set(socketId, { roomCode: normalized, playerId: identity.playerId });
    return { ok: true, room };
  }

  public getByRoomCode(roomCode: string): MeoNoRoom | undefined {
    return this.rooms.get(roomCode.trim().toUpperCase());
  }

  public getContextBySocket(socketId: string): { room: MeoNoRoom; playerId: string } | null {
    const link = this.socketToRoom.get(socketId);
    if (!link) return null;
    const room = this.rooms.get(link.roomCode);
    if (!room) {
      this.socketToRoom.delete(socketId);
      return null;
    }
    return { room, playerId: link.playerId };
  }

  public leaveBySocket(socketId: string): void {
    const ctx = this.getContextBySocket(socketId);
    this.socketToRoom.delete(socketId);
    if (!ctx) return;
    const shouldDestroy = ctx.room.leavePlayer(ctx.playerId);
    if (shouldDestroy) {
      ctx.room.dispose();
      this.rooms.delete(ctx.room.roomCode);
    }
  }

  public detachSocket(socketId: string): void {
    const ctx = this.getContextBySocket(socketId);
    this.socketToRoom.delete(socketId);
    if (!ctx) return;
    ctx.room.handleDisconnect(socketId);
  }

  private cleanupStaleRooms(): void {
    const now = Date.now();
    for (const [code, room] of this.rooms.entries()) {
      const noConnectedHumans = room.players.every((p) => p.isBot || !p.connected);
      if (now - room.lastActivityAt > ROOM_TTL_MS || (noConnectedHumans && now - room.lastActivityAt > 1000 * 60 * 15)) {
        room.dispose();
        this.rooms.delete(code);
      }
    }
  }
}
