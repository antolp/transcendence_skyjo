import type { PrismaClient } from "@prisma/client";
import express, { type Request, type Response, type ErrorRequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import { ZodError } from "zod";
import {
  API_ERROR_MODE_HEADER, DEFAULT_AVATAR, avatarUpdateSchema, createLobbySchema, emptyBodySchema, joinRoomSchema, kickPlayerSchema, lobbyCodeSchema,
  loginSchema, playerIdSchema, registrationSchema, updateLobbyOptionsSchema, usernameSchema,
  type ApiError, type HealthResponse, type LeaderboardEntry, type SessionInfo,
} from "@ft/contracts";
import { SESSION_COOKIE, SESSION_LIFETIME_MS, type Accounts, type Identity } from "./auth/accounts.js";
import { allowedOrigins } from "./auth/origins.js";
import { LobbyError } from "./lobby/errors.js";
import type { LobbyApplicant, LobbyService } from "./lobby/service.js";

function apiError(code: string, message: string): ApiError {
  return { error: { code, message } };
}

function sendApiError(req: Request, res: Response, status: number, code: string, message: string) {
  // The web client handles expected rejections using the JSON error code.
  const inBody = status >= 400 && status < 500 && req.header(API_ERROR_MODE_HEADER) === "body";
  res.set("Cache-Control", "no-store").status(inBody ? 200 : status).json(apiError(code, message));
}

function membershipId(req: Request) {
  const id = playerIdSchema.safeParse(req.header("X-Membership-Id"));
  if (!id.success) throw new LobbyError("NOT_A_MEMBER", "A current membership ID is required", 403);
  return id.data;
}

const bearer = (req: Request) => /^Bearer (\S+)$/.exec(req.header("Authorization") ?? "")?.[1];
const cookieOptions = { httpOnly: true, secure: true, sameSite: "strict", path: "/" } as const;

export function createApp(
  lobby: LobbyService,
  auth: Accounts,
  db: PrismaClient,
  disconnectSession: (tokenHash: string) => void
) {
  const app = express();
  const origins = allowedOrigins();
  app.disable("x-powered-by");
  // The only published entry point is the web proxy. Use its immediate peer for login throttling.
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "16kb" }));
  app.get("/api/health", (_request, response) => {
    const health: HealthResponse = { status: "ok", service: "skyjo-server" };
    response.json(health);
  });

  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const origin = req.header("Origin");
    if (req.method !== "GET" && origin !== undefined && !origins.has(origin)) {
      throw new LobbyError("FORBIDDEN", "Unrecognized request origin", 403);
    }
    next();
  });
  const authorized = (action: (req: Request, res: Response, identity: Identity) => unknown) =>
    async (req: Request, res: Response) => {
      const identity = await auth.resolve(req.headers.cookie, bearer(req));
      auth.requireActive(identity);
      await action(req, res, identity);
    };
  function sessionInfo(identity: Identity): SessionInfo {
    const membership = lobby.current(identity.principal);
    return identity.kind === "account"
      ? { kind: "account", email: identity.email, profile: identity.profile, xp: identity.xp, membership }
      : { kind: "guest", membership };
  }
  function applicant(identity: Identity, guestName?: string): LobbyApplicant {
    return {
      principal: identity.principal,
      profile: identity.kind === "account" ? identity.profile : { username: usernameSchema.parse(guestName), avatarId: DEFAULT_AVATAR },
      requireActive: () => auth.requireActive(identity),
    };
  }

  app.post("/api/guests", (req, res) => {
    emptyBodySchema.parse(req.body ?? {});
    res.status(201).json({ token: auth.guests.issue() });
  });
  app.get("/api/session", async (req, res) => {
    const identity = await auth.resolve(req.headers.cookie, bearer(req), "session").catch((error: unknown) => {
      //The browser can obtain new guest credentials when session recovery finds no valid identity
	  //	(fix error in dev tab on reconnection after browser crash)
      if (req.query.bootstrap === "1" && error instanceof LobbyError && error.code === "UNAUTHORIZED") return null;
      throw error;
    });
    if (!identity) {
      res.status(204).end();
      return;
    }
    res.json(sessionInfo(identity));
  });

  app.get("/api/leaderboard", async (_req, res) => {
    const accounts = await db.account.findMany({
      select: { username: true, avatarId: true, xp: true },
      orderBy: [{ xp: "desc" }, { username: "asc" }],
    });

    let previousXp: number | null = null;
    let previousRank = 0;
    const leaderboard = accounts.map((account, index): LeaderboardEntry => {
      const rank = account.xp === previousXp ? previousRank : index + 1;
      previousXp = account.xp;
      previousRank = rank;
      return { rank, username: account.username, avatarId: account.avatarId, xp: account.xp };
    });

    res.json(leaderboard);
  });

  const loginLimit = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-8", legacyHeaders: false,
    handler: (req, res) => sendApiError(req, res, 429, "TOO_MANY_ATTEMPTS", "Too many sign-in attempts. Try again later."),
  });
  function signIn(mode: "register" | "login") {
    return authorized(async (req, res, guest) => {
      if (guest.kind !== "guest") throw new LobbyError("ALREADY_SIGNED_IN", "Log out before signing into another account", 409);
      const result = mode === "register"
        ? await auth.register(registrationSchema.parse(req.body))
        : await auth.login(loginSchema.parse(req.body));
      if (!result) {
        sendApiError(req, res, 401, "INVALID_CREDENTIALS", "Incorrect email or password");
        return;
      }
      lobby.leaveForSignIn(guest.principal);
      res.cookie(SESSION_COOKIE, result.token, { ...cookieOptions, maxAge: SESSION_LIFETIME_MS });
      res.status(mode === "register" ? 201 : 200).json(sessionInfo(result.identity));
    });
  }
  app.post("/api/accounts/register", loginLimit, signIn("register"));
  app.post("/api/accounts/login", loginLimit, signIn("login"));
  app.post("/api/accounts/logout", authorized(async (req, res, identity) => {
    emptyBodySchema.parse(req.body ?? {});
    if (identity.kind !== "account") throw new LobbyError("UNAUTHORIZED", "Sign in first", 401);
    await auth.logout(identity);
    disconnectSession(identity.tokenHash);
    res.clearCookie(SESSION_COOKIE, cookieOptions).sendStatus(204);
  }));
  app.post("/api/profile/avatar", authorized(async (req, res, identity) => {
    if (identity.kind !== "account") throw new LobbyError("FORBIDDEN", "Sign in to choose an avatar", 403);
    const { avatarId } = avatarUpdateSchema.parse(req.body);
    await auth.saveAvatar(identity, avatarId);
    lobby.updateAvatar(identity.principal, avatarId);
    res.sendStatus(204);
  }));

  const rooms = express.Router();
  rooms.param("code", (_req, res, next, value) => { res.locals.code = lobbyCodeSchema.parse(value); next(); });
  rooms.get("/", (_req, res) => { res.json(lobby.listPublic()); });
  rooms.get("/:code", (_req, res) => { res.json(lobby.lookup(res.locals.code)); });
  rooms.post("/", authorized(async (req, res, identity) => {
    const input = createLobbySchema.parse(req.body);
    res.status(201).json(await lobby.create(applicant(identity, input.username), input));
  }));
  rooms.post("/:code/join", authorized(async (req, res, identity) => {
    const input = joinRoomSchema.parse(req.body);
    res.status(201).json(await lobby.join(applicant(identity, input.username), res.locals.code, input));
  }));
  rooms.get("/:code/state", authorized((req, res, who) => {
    res.json(lobby.state(who.principal, res.locals.code, membershipId(req)));
  }));
  rooms.post("/:code/options", authorized((req, res, who) => {
    lobby.updateOptions(who.principal, res.locals.code, membershipId(req), updateLobbyOptionsSchema.parse(req.body));
    res.sendStatus(204);
  }));
  rooms.post("/:code/start", authorized((req, res, who) => {
    emptyBodySchema.parse(req.body ?? {});
    res.json(lobby.start(who.principal, res.locals.code, membershipId(req)));
  }));
  rooms.post("/:code/bots", authorized((req, res, who) => {
    emptyBodySchema.parse(req.body ?? {});
    lobby.addBot(who.principal, res.locals.code, membershipId(req));
    res.sendStatus(204);
  }));
  rooms.post("/:code/kick", authorized((req, res, who) => {
    const { playerId } = kickPlayerSchema.parse(req.body);
    lobby.kick(who.principal, res.locals.code, membershipId(req), playerId);
    res.sendStatus(204);
  }));
  rooms.post("/:code/leave", authorized((req, res, who) => {
    emptyBodySchema.parse(req.body ?? {});
    lobby.leave(who.principal, res.locals.code, membershipId(req));
    res.sendStatus(204);
  }));
  app.use("/api/lobbies", rooms);
  app.use((_req, res) => { res.status(404).json(apiError("NOT_FOUND", "Route not found")); });

  const errorHandler: ErrorRequestHandler = (error: unknown, req, res, _next) => {
    if (error instanceof LobbyError) {
      sendApiError(req, res, error.status, error.code, error.message);
    } else if (error instanceof ZodError) {
      sendApiError(req, res, 400, "INVALID_INPUT", "Invalid request data");
    } else if ((error as { type?: string } | null)?.type === "entity.too.large") {
      sendApiError(req, res, 413, "PAYLOAD_TOO_LARGE", "Request body exceeds limit");
    } else if ((error as { type?: string } | null)?.type === "entity.parse.failed") {
      sendApiError(req, res, 400, "INVALID_JSON", "Malformed JSON body");
    } else {
      console.error("Unhandled request error", error);
      res.status(500).json(apiError("INTERNAL_ERROR", "Internal server error"));
    }
  };
  app.use(errorHandler);
  return app;
}
