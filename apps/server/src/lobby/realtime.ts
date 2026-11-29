import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { ZodError } from "zod";
import {
  EVENTS, gameCommandSchema, gameSubscribeSchema, type Acknowledgement,
  type NamedLobbyClientEvents, type ServerToClientEvents, type InterServerEvents, type NamedLobbySocketData,
} from "@ft/contracts";
import { joinLobbySchema } from "@ft/contracts/lobby";
import type { GuestAuth } from "../guest.js";
import { LobbyError } from "./errors.js";
import type { LobbyNotifications, LobbyService } from "./service.js";

export const lobbyChannel = (roomId: string) => `skyjo:lobby:${roomId}`;
type LobbyIo = Server<NamedLobbyClientEvents, ServerToClientEvents, InterServerEvents, NamedLobbySocketData>;
type LobbySocket = Socket<NamedLobbyClientEvents, ServerToClientEvents, InterServerEvents, NamedLobbySocketData>;

function clearGrant(socket: LobbySocket) {
  const ref = socket.data.membership;
  delete socket.data.membership;
  if (ref) void socket.leave(lobbyChannel(ref.roomId));
  return ref;
}

export function lobbyNotifications(io: LobbyIo): LobbyNotifications {
  function socketsIn(roomId: string): LobbySocket[] {
    const sockets: LobbySocket[] = [];
    for (const id of io.sockets.adapter.rooms.get(lobbyChannel(roomId)) ?? []) {
      const socket = io.sockets.sockets.get(id);
      if (socket?.data.membership?.roomId === roomId) sockets.push(socket);
    }
    return sockets;
  }
  return {
    changed: (roomId, revision) => io.to(lobbyChannel(roomId)).emit(EVENTS.LOBBY_CHANGED, { revision }),
    revoked(roomId, playerId, reason) {
      for (const socket of socketsIn(roomId)) {
        if (socket.data.membership?.playerId !== playerId) continue;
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
    terminated: (roomId, event) => io.to(lobbyChannel(roomId)).emit(EVENTS.GAME_TERMINATED, event),
    snapshots(match) {
      for (const socket of socketsIn(match.roomId)) {
        socket.emit(EVENTS.GAME_SNAPSHOT, match.snapshotFor(socket.data.membership!.playerId));
      }
    },
  };
}

function reply<T>(ack: (result: Acknowledgement<T>) => void, action: () => T) {
  if (typeof ack !== "function") return;
  try { ack({ ok: true, data: action() }); }
  catch (error) {
    if (error instanceof LobbyError) ack({ ok: false, error: { code: error.code, message: error.message } });
    else if (error instanceof ZodError) ack({ ok: false, error: { code: "INVALID_INPUT", message: "Invalid socket request" } });
    else {
      console.error("Socket request failed", error);
      ack({ ok: false, error: { code: "INTERNAL_ERROR", message: "Socket request failed" } });
    }
  }
}

export function createLobbySocketServer(): LobbyIo {
  const allowedOrigins = new Set(
    (process.env.ALLOWED_ORIGINS ?? "http://localhost:8080,http://127.0.0.1:8080,http://localhost:5173,http://127.0.0.1:5173,http://localhost:3001,http://127.0.0.1:3001")
      .split(",").map(origin => origin.trim()).filter(Boolean),
  );
  return new Server({
    path: "/socket.io", maxHttpBufferSize: 4 * 1024, cors: { origin: false },
    allowRequest(request, accept) {
      const origin = request.headers.origin;
      if (!origin) return accept(null, true);
      try { accept(null, allowedOrigins.has(new URL(origin).origin)); }
      catch { accept("Invalid Origin", false); }
    },
  });
}

export function attachLobbySockets(io: LobbyIo, httpServer: HttpServer, lobby: LobbyService, auth: GuestAuth) {
  io.attach(httpServer);
  io.on("connection", socket => {
    function detach() {
      const old = clearGrant(socket);
      if (old) lobby.disconnect(old, socket.id);
    }
    function membership() {
      const ref = socket.data.membership;
      if (!ref || !socket.rooms.has(lobbyChannel(ref.roomId))) throw new LobbyError("UNAUTHORIZED", "Join the lobby first", 401);
      return ref;
    }
    socket.on("disconnect", detach);
    socket.on(EVENTS.LOBBY_JOIN, (input, ack) => {
      if (typeof ack !== "function") { detach(); return; }
      reply(ack, () => {
        try {
          const { token, ...ref } = joinLobbySchema.parse(input);
          const principal = auth.resolve(token);
          const old = socket.data.membership;
          if (old && (old.playerId !== ref.playerId || old.roomId !== ref.roomId || old.code !== ref.code)) detach();
          // Credential verification, deadline check and grant are synchronous.
          // Back-to-back attempts therefore take effect in packet order.
          const activeMatchId = lobby.connect(principal, ref, socket.id);
          socket.data.membership = ref;
          void socket.join(lobbyChannel(ref.roomId));
          return { ...ref, activeMatchId };
        } catch (error) { detach(); throw error; }
      });
    });
    socket.on(EVENTS.GAME_SUBSCRIBE, (input, ack) => reply(ack, () => {
      const ref = membership();
      const { matchId } = gameSubscribeSchema.parse(input);
      return lobby.subscribe(ref, socket.id, matchId);
    }));
    socket.on(EVENTS.GAME_COMMAND, (input, ack) => reply(ack, () => {
      const ref = membership();
      const { matchId, expectedRevision, command } = gameCommandSchema.parse(input);
      try { return { revision: lobby.command(ref, socket.id, matchId, expectedRevision, command) }; }
      catch (error) {
        if (error instanceof LobbyError && ["STALE_REVISION", "ILLEGAL_MOVE", "FORBIDDEN"].includes(error.code)) {
          socket.emit(EVENTS.GAME_SNAPSHOT, lobby.subscribe(ref, socket.id, matchId));
        }
        throw error;
      }
    }));
  });
}
