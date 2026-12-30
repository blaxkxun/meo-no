import { AVATAR_OPTIONS, type PlayerIdentity } from '@meo-no/shared';

const IDENTITY_KEY = 'meo_no_player_identity_v1';
const LAST_ROOM_KEY = 'meo_no_last_room_v1';

function generatePlayerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `p_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Reads the permanently saved browser-profile identity (name, avatar, UUID).
 * Returns null if the user has not completed onboarding yet.
 */
export function loadIdentity(): PlayerIdentity | null {
  try {
    const raw = localStorage.getItem(IDENTITY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerIdentity>;
    if (!parsed.playerId || !parsed.name || parsed.name.trim().length === 0) {
      return null;
    }
    const validAvatar = AVATAR_OPTIONS.some((a) => a.id === parsed.avatarId)
      ? parsed.avatarId!
      : AVATAR_OPTIONS[0].id;
    return {
      playerId: parsed.playerId,
      name: parsed.name.trim().slice(0, 24),
      avatarId: validAvatar,
    };
  } catch {
    return null;
  }
}

export function saveIdentity(name: string, avatarId: string, existingId?: string): PlayerIdentity {
  const cleanName = name.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 24);
  const identity: PlayerIdentity = {
    playerId: existingId || loadIdentity()?.playerId || generatePlayerId(),
    name: cleanName,
    avatarId: AVATAR_OPTIONS.some((a) => a.id === avatarId) ? avatarId : AVATAR_OPTIONS[0].id,
  };
  try {
    localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return identity;
}

export function saveLastRoomCode(roomCode: string | null): void {
  try {
    if (roomCode) {
      localStorage.setItem(LAST_ROOM_KEY, roomCode.toUpperCase());
    } else {
      localStorage.removeItem(LAST_ROOM_KEY);
    }
  } catch {
    // Ignore
  }
}

export function loadLastRoomCode(): string | null {
  try {
    return localStorage.getItem(LAST_ROOM_KEY);
  } catch {
    return null;
  }
}
