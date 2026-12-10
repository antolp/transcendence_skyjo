import {
  EVENTS,
  type Departure,
  type LobbyMembership,
  type LobbySnapshot,
  type SkyjoSnapshot,
} from "@ft/contracts";
import { fetchLobbyState, LobbyApiError, membershipLost } from "../../lobby/api";
import { joinLobbyChannel, openLobbySocket, type LobbySocket } from "./lobbySocket";

const POLL_INTERVAL_MS = 15000;
const UNKNOWN_ERROR = "UNKNOWN";

export type RoomConnection = "joining" | "joined" | "disconnected";
export type RoomExit = Departure | "closed" | "lost";

export type RoomHandlers = {
  onLobbyState: (next: LobbySnapshot, frame: SkyjoSnapshot | null) => void;
  onGameFrame: (frame: SkyjoSnapshot) => void;
  onConnection: (connection: RoomConnection) => void;
  onError: (code: string | null) => void;
  onExit: (reason: RoomExit) => void;
};

// One live connection to a lobby: its socket plus the counters that discard outdated answers.
export type RoomLink = {
  socket: LobbySocket;
  membership: LobbyMembership;
  guestToken: string | undefined;
  handlers: RoomHandlers;
  abort: AbortController;
  pollTimer: number;
  generation: number;
  requestNumber: number;
  pendingFrame: SkyjoSnapshot | null;
  isLeaving: boolean;
};

export function closeRoomLink(link: RoomLink): void {
  link.abort.abort();
  window.clearInterval(link.pollTimer);
  link.socket.removeAllListeners();
  link.socket.disconnect();
}

function exitRoom(link: RoomLink, reason: RoomExit): void {
  if (link.abort.signal.aborted) return;
  closeRoomLink(link);
  link.handlers.onExit(link.isLeaving ? "left" : reason);
}

function reportFailure(link: RoomLink, cause: unknown): void {
  const code = cause instanceof LobbyApiError ? cause.code : UNKNOWN_ERROR;
  if (membershipLost(code)) exitRoom(link, "lost");
  else link.handlers.onError(code);
}

// Asks the server for the complete lobby state. Called on every change and reconnection.
export async function refreshRoom(link: RoomLink): Promise<void> {
  if (link.abort.signal.aborted) return;
  link.requestNumber += 1;
  const request = link.requestNumber;
  const isObsolete = () => link.abort.signal.aborted || request !== link.requestNumber;
  try {
    const next = await fetchLobbyState(link.membership, link.guestToken, link.abort.signal);
    if (isObsolete()) return;
    if (next.roomId !== link.membership.roomId || next.you.id !== link.membership.playerId) {
      exitRoom(link, "lost");
      return;
    }
    // After a refused handshake the socket stops retrying by itself.
    if (!link.socket.active) link.socket.connect();
    const frame = link.pendingFrame;
    link.pendingFrame = null;
    link.handlers.onLobbyState(next, frame);
  } catch (cause) {
    if (!isObsolete()) reportFailure(link, cause);
  }
}

async function handleConnect(link: RoomLink): Promise<void> {
  link.generation += 1;
  const generation = link.generation;
  const isObsolete = () => link.abort.signal.aborted || generation !== link.generation;
  link.handlers.onConnection("joining");
  try {
    const ack = await joinLobbyChannel(link.socket, link.membership);
    if (isObsolete()) return;
    if (!ack.ok) {
      link.handlers.onConnection("disconnected");
      reportFailure(link, new LobbyApiError(ack.error.code, ack.error.message));
      return;
    }
    link.handlers.onConnection("joined");
    link.handlers.onError(null);
    await refreshRoom(link);
  } catch {
    // No answer in time: start the connection again.
    if (!isObsolete()) link.socket.disconnect().connect();
  }
}

function receiveFrame(link: RoomLink, frame: SkyjoSnapshot): void {
  if (link.abort.signal.aborted || frame.roomId !== link.membership.roomId) return;
  // Kept for the next refresh: a frame can arrive before the lobby announces its match.
  link.pendingFrame = frame;
  link.handlers.onGameFrame(frame);
}

function listen(link: RoomLink): void {
  const { socket, membership, handlers } = link;
  socket.on("connect", () => void handleConnect(link));
  socket.on("disconnect", () => {
    link.generation += 1;
    handlers.onConnection("disconnected");
  });
  socket.on("connect_error", () => handlers.onConnection("disconnected"));
  socket.on(EVENTS.LOBBY_CHANGED, () => void refreshRoom(link));
  socket.on(EVENTS.GAME_TERMINATED, () => void refreshRoom(link));
  socket.on(EVENTS.GAME_SNAPSHOT, frame => receiveFrame(link, frame));
  socket.on(EVENTS.LOBBY_REVOKED, event => {
    if (event.playerId === membership.playerId) exitRoom(link, event.reason);
  });
  socket.on(EVENTS.LOBBY_DESTROYED, event => {
    if (event.roomId === membership.roomId) exitRoom(link, "closed");
  });
}

export function openRoomLink(
  membership: LobbyMembership,
  guestToken: string | undefined,
  handlers: RoomHandlers,
): RoomLink {
  const link: RoomLink = {
    socket: openLobbySocket(guestToken),
    membership,
    guestToken,
    handlers,
    abort: new AbortController(),
    pollTimer: 0,
    generation: 0,
    requestNumber: 0,
    pendingFrame: null,
    isLeaving: false,
  };
  link.pollTimer = window.setInterval(() => void refreshRoom(link), POLL_INTERVAL_MS);
  listen(link);
  // The initial refresh starts the socket once the membership is confirmed.
  void refreshRoom(link);
  return link;
}

// Runs one request for this room and reports its failure instead of throwing.
// Answers whether the request succeeded.
export async function performRoomRequest(
  link: RoomLink,
  work: (link: RoomLink) => Promise<unknown>,
): Promise<boolean> {
  try {
    await work(link);
    link.handlers.onError(null);
    return true;
  } catch (cause) {
    if (link.abort.signal.aborted) return false;
    reportFailure(link, cause);
    void refreshRoom(link);
    return false;
  }
}
