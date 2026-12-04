import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { ZodError } from "zod";
import {
  EVENTS, gameCommandSchema, gameSubscribeSchema, joinLobbySchema, type Acknowledgement,
  type ClientToServerEvents, type ServerToClientEvents, type InterServerEvents, type LobbyMembership,
} from "@ft/contracts";
import type { Accounts, Identity } from "../auth/accounts.js";
import { allowedOrigins } from "../auth/origins.js";
import { LobbyError } from "./errors.js";
import type { LobbyNotifications, LobbyService } from "./service.js";

export const lobbyChannel = (roomId: string) => `skyjo:lobby:${roomId}`;
export const sessionChannel = (hash: string) => `skyjo:session:${hash}`;
type SocketData = { identity: Identity; membership?: LobbyMembership };
type LobbyIo = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type LobbySocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

function clearGrant(socket: LobbySocket) {
  const ref = socket.data.membership;
  delete socket.data.membership;
  if (ref) void socket.leave(lobbyChannel(ref.roomId));
  return ref;
}

export function lobbyNotifications(io: LobbyIo, auth: Accounts): LobbyNotifications {
  function socketsIn(roomId: string): LobbySocket[] {
    const sockets: LobbySocket[] = [];
    for (const id of io.sockets.adapter.rooms.get(lobbyChannel(roomId)) ?? []) {
      const socket = io.sockets.sockets.get(id);
      if (socket?.data.membership?.roomId === roomId && auth.active(socket.data.identity)) sockets.push(socket);
    }
    return sockets;
  }
  return {
    changed(roomId, revision) {
      for (const socket of socketsIn(roomId)) socket.emit(EVENTS.LOBBY_CHANGED, { revision });
    },
    revoked(roomId, playerId, reason) {
      for (const socket of socketsIn(roomId)) {
        if (socket.data.membership?.playerId !== playerId) 
			continue;
        clearGrant(socket);
        socket.emit(EVENTS.LOBBY_REVOKED, { playerId, reason });
      }
    },
    destroyed(roomId, reason) {
      for (const socket of socketsIn(roomId)) {
        clearGrant(socket);
        socket.emit(EVENTS.LOBBY_DESTROYED, { roomId, reason });
      }
    },
    terminated(roomId, event) {
      for (const socket of socketsIn(roomId)) socket.emit(EVENTS.GAME_TERMINATED, event);
    },
    snapshots(match) {
      for (const socket of socketsIn(match.roomId)) {
        socket.emit(EVENTS.GAME_SNAPSHOT, match.snapshotFor(socket.data.membership!.playerId));
      }
    },
  };
}

async function reply<T>(
  ack: (result: Acknowledgement<T>) => void,
  action: () => T | Promise<T>
): Promise<void> {
  if (typeof ack !== "function")
    return;

  try {
    ack({ ok: true, data: await action() });
  }
  catch (error) {
    if (error instanceof LobbyError)
      ack({ ok: false, error: { code: error.code, message: error.message } });
    else if (error instanceof ZodError)
      ack({ ok: false, error: { code: "INVALID_INPUT", message: "Invalid socket request" } });
    else {
      console.error("Socket request failed", error);
      ack({ ok: false, error: { code: "INTERNAL_ERROR", message: "Socket request failed" } });
    }
  }
}

export function createLobbySocketServer(): LobbyIo {
  const origins = allowedOrigins();
  return new Server({
    path: "/socket.io", maxHttpBufferSize: 4 * 1024, cors: { origin: false },
    allowRequest(request, accept) {
      const origin = request.headers.origin;
      if (!origin) return accept(null, true);
      accept(null, origins.has(origin));
    },
  });
}

export function attachLobbySockets(io: LobbyIo, httpServer: HttpServer, lobby: LobbyService, auth: Accounts, now = Date.now) {
  io.attach(httpServer);
  io.use(async (socket, next) => {
    try {
      socket.data.identity = await auth.resolve(socket.request.headers.cookie, socket.handshake.auth.token);
      next();
    } catch { next(new Error("Authentication required")); }
  });
  io.on("connection", socket => {
    const identity = socket.data.identity;
    if (!auth.active(identity)) { socket.disconnect(true); return; }
    if (identity.kind === "account") {
      void socket.join(sessionChannel(identity.tokenHash));
      const expiry = setTimeout(() => socket.disconnect(true), identity.expiresAt - now());
      expiry.unref();
      socket.once("disconnect", () => clearTimeout(expiry));
    }
    function detach() {
      const old = clearGrant(socket);
      if (old) lobby.disconnect(old, socket.id);
    }
    function membership() {
      auth.requireActive(identity);
      const ref = socket.data.membership;
      if (!ref || !socket.rooms.has(lobbyChannel(ref.roomId))) throw new LobbyError("UNAUTHORIZED", "Join the lobby first", 401);
      return ref;
    }
    socket.on("disconnect", detach);
    socket.on(EVENTS.LOBBY_JOIN, (input, ack) => {
      if (typeof ack !== "function") {
        detach();
        return;
      }

      void reply(ack, () => {
        try {
          const ref = joinLobbySchema.parse(input);
          auth.requireActive(identity);
          const old = socket.data.membership;

          if (old && (
            old.playerId !== ref.playerId ||
            old.roomId !== ref.roomId ||
            old.code !== ref.code
          ))
            detach();

          const activeMatchId = lobby.connect(identity.principal, ref, socket.id);
          socket.data.membership = ref;
          void socket.join(lobbyChannel(ref.roomId));
          return { ...ref, activeMatchId };
        } catch (error) {
          detach();
          throw error;
        }
      });
    });

    socket.on(EVENTS.GAME_SUBSCRIBE, (input, ack) => {
      void reply(ack, () => {
        const ref = membership();
        const { matchId } = gameSubscribeSchema.parse(input);
        return lobby.subscribe(ref, socket.id, matchId);
      });
    });

    socket.on(EVENTS.GAME_COMMAND, (input, ack) => {
      void reply(ack, async () => {
        const ref = membership();
        const { matchId, expectedRevision, command } =
          gameCommandSchema.parse(input);

        try {
          return {
            revision: await lobby.command(
              ref,
              socket.id,
              matchId,
              expectedRevision,
              command
            )
          };
        } catch (error) {
          if (
            error instanceof LobbyError &&
            ["STALE_REVISION", "ILLEGAL_MOVE", "FORBIDDEN"].includes(error.code)
          ) {
            socket.emit(
              EVENTS.GAME_SNAPSHOT,
              lobby.subscribe(ref, socket.id, matchId)
            );
          }
          throw error;
        }
      });
    });
  });
}