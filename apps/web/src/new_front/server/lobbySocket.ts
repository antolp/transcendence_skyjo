import { io, type Socket } from "socket.io-client";
import {
  EVENTS,
  type Acknowledgement,
  type ClientToServerEvents,
  type GameCommandAck,
  type GameCommandRequest,
  type LobbyMembership,
  type ServerToClientEvents,
} from "@ft/contracts";

const ACK_TIMEOUT_MS = 5000;

export type LobbySocket = Socket<ServerToClientEvents, ClientToServerEvents>;
type JoinLobbyAck = Acknowledgement<LobbyMembership & { activeMatchId: string | null }>;

// Guests authenticate with their token; accounts with the session cookie sent by the browser.
export function openLobbySocket(guestToken: string | undefined): LobbySocket {
  const auth = guestToken ? { token: guestToken } : {};
  return io({
    path: "/socket.io",
    auth,
    autoConnect: false,
    forceNew: true,
    // A lobby can be closed as soon as it joins over polling. Keep the fallback on
    // polling so that closing the lobby never aborts a WebSocket upgrade.
    transports: ["websocket", "polling"],
    tryAllTransports: true,
    upgrade: false,
  });
}

export function joinLobbyChannel(
  socket: LobbySocket,
  membership: LobbyMembership,
): Promise<JoinLobbyAck> {
  return new Promise((resolve, reject) => {
    socket.timeout(ACK_TIMEOUT_MS).emit(EVENTS.LOBBY_JOIN, membership, (error, ack) => {
      if (error) reject(error);
      else resolve(ack);
    });
  });
}

export function sendGameCommand(
  socket: LobbySocket,
  request: GameCommandRequest,
): Promise<GameCommandAck> {
  return new Promise((resolve, reject) => {
    socket.timeout(ACK_TIMEOUT_MS).emit(EVENTS.GAME_COMMAND, request, (error, ack) => {
      if (error) reject(error);
      else resolve(ack);
    });
  });
}
