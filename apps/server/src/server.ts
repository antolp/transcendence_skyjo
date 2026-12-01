import { createServer } from "node:http";
import { createApp } from "./app.js";
import { Accounts } from "./auth/accounts.js";
import type { PrismaClient } from "@prisma/client";
import { GuestAuth } from "./guest.js";
import { attachLobbySockets, createLobbySocketServer, lobbyNotifications } from "./lobby/realtime.js";
import { LobbyService } from "./lobby/service.js";

export function createSkyjoServer(options: { db: PrismaClient; signingKey: Buffer; now?: () => number; disconnectGraceMs?: number }) {
  const auth = new GuestAuth(options.signingKey);
  const accounts = new Accounts(options.db, options.now);
  const io = createLobbySocketServer();
  const lobby = new LobbyService(lobbyNotifications(io), options.now, options.disconnectGraceMs);
  const httpServer = createServer(createApp(lobby, auth));
  attachLobbySockets(io, httpServer, lobby, auth);
  const cleanup = setInterval(() => lobby.expireDue(), 1000);
  const prune = setInterval(() => {
    void accounts.pruneExpired().catch(error => console.error("Session cleanup failed", error));
  }, 60 * 60 * 1000);
  cleanup.unref();
  prune.unref();
  httpServer.once("close", () => { clearInterval(cleanup); clearInterval(prune); });
  return { httpServer, io, lobby };
}
