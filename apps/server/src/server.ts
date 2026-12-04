import { createServer } from "node:http";
import type { PrismaClient } from "@prisma/client";
import { createApp } from "./app.js";
import { Accounts } from "./auth/accounts.js";
import { GuestAuth } from "./guest.js";
import { attachLobbySockets, createLobbySocketServer, lobbyNotifications, sessionChannel } from "./lobby/realtime.js";
import { LobbyService } from "./lobby/service.js";

export function createSkyjoServer(options: { db: PrismaClient; signingKey: Buffer; now?: () => number; disconnectGraceMs?: number }) {
  const auth = new Accounts(new GuestAuth(options.signingKey), options.db, options.now);
  const io = createLobbySocketServer();
  const lobby = new LobbyService(lobbyNotifications(io, auth), options.db, options.now, options.disconnectGraceMs);
  const httpServer = createServer(createApp(
    lobby, auth, options.db, hash => io.in(sessionChannel(hash)).disconnectSockets(true),
  ));
  attachLobbySockets(io, httpServer, lobby, auth, options.now);
  const cleanup = setInterval(() => lobby.expireDue(), 1000);
  const saveResults = setInterval(() => { void lobby.retryMatchResults(); }, 10_000);
  const prune = setInterval(() => {
    void auth.pruneExpired().catch(error => console.error("Session cleanup failed", error));
  }, 60 * 60 * 1000);
  cleanup.unref();
  saveResults.unref();
  prune.unref();
  httpServer.once("close", () => {
    clearInterval(cleanup);
    clearInterval(saveResults);
    clearInterval(prune);
  });
  return { httpServer, io, lobby };
}
