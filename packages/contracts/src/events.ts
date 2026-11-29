import type { LobbyChangedEvent } from "./lobby.js";
import type { Departure, LobbyMembership, MatchTermination, SocketLobbyJoin } from "./lobbyLifecycle.js";
import type { GameCommandRequest, GameSubscribeRequest, SkyjoSnapshot } from "./skyjo.js";

// Shared event names prevent client/server protocol typos.
export const EVENTS = {
  LOBBY_JOIN: "lobby:join",
  LOBBY_CHANGED: "lobby:changed",
  LOBBY_KICKED: "lobby:kicked",
  LOBBY_REVOKED: "lobby:revoked",
  LOBBY_DESTROYED: "lobby:destroyed",
  GAME_TERMINATED: "game:terminated",
  GAME_SUBSCRIBE: "game:subscribe",
  GAME_COMMAND: "game:command",
  GAME_SNAPSHOT: "game:snapshot",
} as const;

export type Acknowledgement<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

export type GameSubscribeAck = Acknowledgement<SkyjoSnapshot>;
// On success, revision is the version produced by the command.
export type GameCommandAck = Acknowledgement<{ revision: number }>;

export interface ClientToServerEvents {
  "lobby:join": (
    command: { token: string },
    acknowledge: (result: Acknowledgement<{ playerId: string; activeMatchId: string | null }>) => void,
  ) => void;
  // Resolve the viewer from the authenticated lobby socket.
  [EVENTS.GAME_SUBSCRIBE]: (
    request: GameSubscribeRequest,
    acknowledge: (result: GameSubscribeAck) => void,
  ) => void;
  // Apply commands for that seat. Reject a mismatched expectedRevision with STALE_REVISION.
  [EVENTS.GAME_COMMAND]: (
    request: GameCommandRequest,
    acknowledge: (result: GameCommandAck) => void,
  ) => void;
}

// Named lobbies authenticate both the guest and the specific membership
export interface NamedLobbyClientEvents extends Omit<ClientToServerEvents, "lobby:join"> {
  "lobby:join": (
    command: SocketLobbyJoin,
    acknowledge: (result: Acknowledgement<LobbyMembership & { activeMatchId: string | null }>) => void,
  ) => void;
}

export interface ServerToClientEvents {
  "lobby:changed": (event: LobbyChangedEvent) => void;
  "lobby:kicked": () => void;
  "lobby:revoked": (event: { playerId: string; reason: Departure }) => void;
  "lobby:destroyed": (event: { roomId: string; reason: "left" | "expired" }) => void;
  "game:terminated": (event: MatchTermination) => void;
  // Each authenticated viewer receives their own snapshot.
  [EVENTS.GAME_SNAPSHOT]: (snapshot: SkyjoSnapshot) => void;
}

export interface InterServerEvents {}
export interface SocketData { lobbyPlayerId?: string }
export interface NamedLobbySocketData { membership?: LobbyMembership }
