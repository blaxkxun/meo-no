import { io, type Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@meo-no/shared';

export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socketInstance: TypedSocket | null = null;

export function getSocket(): TypedSocket {
  if (!socketInstance) {
    // In production (e.g. Vercel frontend + Render/Railway backend), set VITE_SERVER_URL.
    // Locally with Vite dev proxy or single-host deploy, leaving it unset connects to same origin.
    const serverUrl = (import.meta.env.VITE_SERVER_URL as string | undefined)?.trim() || undefined;
    socketInstance = io(serverUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });
  }
  return socketInstance;
}
