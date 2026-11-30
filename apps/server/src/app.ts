import express, { type Request, type ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import {
  createLobbySchema, joinRoomSchema, kickPlayerSchema, lobbyCodeSchema, emptyBodySchema, playerIdSchema,
  updateLobbyOptionsSchema, type ApiError, type HealthResponse,
} from "@ft/contracts";
import { LobbyError } from "./lobby/errors.js";
import type { GuestAuth } from "./guest.js";
import type { LobbyService } from "./lobby/service.js";

function apiError(code: string, message: string): ApiError {
  return { error: { code, message } };
}

function membershipId(req: Request) {
  const id = playerIdSchema.safeParse(req.header("X-Membership-Id"));
  if (!id.success) throw new LobbyError("NOT_A_MEMBER", "A current membership ID is required", 403);
  return id.data;
}

export function createApp(lobby: LobbyService, auth: GuestAuth) {
  const principal = (req: Request) => auth.resolve(/^Bearer (\S+)$/.exec(req.header("Authorization") ?? "")?.[1] ?? "");
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.get("/api/health", (_request, response) => {
    const health: HealthResponse = { status: "ok", service: "skyjo-server" };
    response.json(health);
  });

  app.use("/api", (_req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
  app.post("/api/guests", (req, res) => {
    emptyBodySchema.parse(req.body ?? {});
    res.status(201).json({ token: auth.issue() });
  });
  app.get("/api/guests/me", (req, res) => { res.json({ membership: lobby.current(principal(req)) }); });

  const rooms = express.Router();
  rooms.param("code", (_req, res, next, value) => { res.locals.code = lobbyCodeSchema.parse(value); next(); });
  rooms.get("/", (_req, res) => { res.json(lobby.listPublic()); });
  rooms.post("/", async (req, res) => {
    res.status(201).json(await lobby.create(principal(req), createLobbySchema.parse(req.body)));
  });
  rooms.get("/:code", (_req, res) => { res.json(lobby.lookup(res.locals.code)); });
  rooms.post("/:code/join", async (req, res) => {
    res.status(201).json(await lobby.join(principal(req), res.locals.code, joinRoomSchema.parse(req.body)));
  });
  rooms.get("/:code/state", (req, res) => {
    res.json(lobby.state(principal(req), res.locals.code, membershipId(req)));
  });
  rooms.post("/:code/options", (req, res) => {
    lobby.updateOptions(principal(req), res.locals.code, membershipId(req), updateLobbyOptionsSchema.parse(req.body));
    res.sendStatus(204);
  });
  rooms.post("/:code/start", (req, res) => {
    emptyBodySchema.parse(req.body ?? {});
    res.json(lobby.start(principal(req), res.locals.code, membershipId(req)));
  });
  rooms.post("/:code/kick", (req, res) => {
    const { playerId } = kickPlayerSchema.parse(req.body);
    lobby.kick(principal(req), res.locals.code, membershipId(req), playerId);
    res.sendStatus(204);
  });
  rooms.post("/:code/leave", (req, res) => {
    emptyBodySchema.parse(req.body ?? {});
    lobby.leave(principal(req), res.locals.code, membershipId(req));
    res.sendStatus(204);
  });
  app.use("/api/lobbies", rooms);
  app.use((_req, res) => { res.status(404).json(apiError("NOT_FOUND", "Route not found")); });

  const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    if (error instanceof LobbyError) {
      res.status(error.status).json(apiError(error.code, error.message));
    } else if (error instanceof ZodError) {
      res.status(400).json(apiError("INVALID_INPUT", "Invalid request data"));
    } else if ((error as { type?: string } | null)?.type === "entity.too.large") {
      res.status(413).json(apiError("PAYLOAD_TOO_LARGE", "Request body exceeds limit"));
    } else if ((error as { type?: string } | null)?.type === "entity.parse.failed") {
      res.status(400).json(apiError("INVALID_JSON", "Malformed JSON body"));
    } else {
      console.error("Unhandled request error", error);
      res.status(500).json(apiError("INTERNAL_ERROR", "Internal server error"));
    }
  };
  app.use(errorHandler);
  return app;
}
