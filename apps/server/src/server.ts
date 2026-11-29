import { createServer } from "node:http";
import { createApp } from "./app.js";
import { GuestAuth } from "./guest.js";
import { attachLobbySockets, createLobbySocketServer, lobbyNotifications } from "./lobby/realtime.js";
import { LobbyService } from "./lobby/service.js";

export function createSkyjoServer(options: { signingKey: Buffer; now?: () => number; disconnectGraceMs?: number }) {
  const auth = new GuestAuth(options.signingKey);
  const io = createLobbySocketServer();
  const lobby = new LobbyService(lobbyNotifications(io), options.now, options.disconnectGraceMs);
  const httpServer = createServer(createApp(lobby, auth));
  attachLobbySockets(io, httpServer, lobby, auth);
  const cleanup = setInterval(() => lobby.expireDue(), 1000);
  cleanup.unref();
  httpServer.once("close", () => clearInterval(cleanup));
  return { httpServer, io, lobby };
}
