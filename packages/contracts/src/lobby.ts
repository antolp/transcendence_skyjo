import { z } from "zod";
import { deckCountsSchema, type DeckCounts, type SkyjoSnapshot } from "./skyjo.js";

export const ROOM_CAPACITY = 9;
export const lobbyCodeSchema = z.string().trim()
  .regex(/^[A-Za-z0-9]{8}$/, "Enter the eight-character lobby code").toUpperCase();
export const usernameSchema = z.string().trim().min(2).max(20)
  .regex(/^[\p{L}\p{N}_ -]+$/u, "Use letters, numbers, spaces, hyphens or underscores");
const nameSchema = z.string().trim().min(1).max(60).regex(/^[^\p{Cc}]+$/u, "Use a single-line lobby name");
const passwordSchema = z.string().min(1).max(128).regex(/\S/u, "Enter a lobby password");
const fields = { name: nameSchema, username: usernameSchema };
export const createLobbySchema = z.discriminatedUnion("visibility", [
  z.object({ ...fields, visibility: z.literal("public") }).strict(),
  z.object({ ...fields, visibility: z.literal("private"), password: passwordSchema }).strict(),
]);
export const joinRoomSchema = z.object({ username: usernameSchema, password: passwordSchema.optional() }).strict();
export const emptyBodySchema = z.object({}).strict();
export const playerIdSchema = z.string().uuid();
export const kickPlayerSchema = z.object({ playerId: playerIdSchema }).strict();

export const guestTokenSchema = z.string().regex(/^v1\.[a-f0-9]{32}\.[a-f0-9]{64}$/);
export const joinLobbySchema = z.object({
  roomId: z.string().uuid(), code: lobbyCodeSchema, playerId: playerIdSchema, token: guestTokenSchema,
}).strict();

export type CreateLobbyInput = z.infer<typeof createLobbySchema>;
export type JoinRoomInput = z.infer<typeof joinRoomSchema>;
export type SocketLobbyJoin = z.infer<typeof joinLobbySchema>;
export type LobbyMembership = Omit<SocketLobbyJoin, "token">;
export type CurrentMembership = LobbyMembership & { name: string };
export type LobbyAdmission = CurrentMembership & { revision: number };
export type Departure = "left" | "kicked" | "expired";
export type MatchTermination = { matchId: string; username: string; reason: Departure };
export type LobbyMetadata = {
  roomId: string;
  code: string;
  name: string;
  visibility: CreateLobbyInput["visibility"];
  createdAt: string;
  playerCount: number;
  matchStatus: "waiting" | "playing" | "finished";
};
export type LobbyPlayer = { id: string; username: string; isAdmin: boolean; connected: boolean };
export type LobbyChangedEvent = { revision: number };
export type LobbySettings = Readonly<{
  capacity: number;
  disconnectGraceMs: number;
  deckCounts: DeckCounts;
}>;
export const updateLobbyOptionsSchema = z.object({
  deckCounts: deckCountsSchema,
  expectedSettingsRevision: z.number().int().nonnegative().safe(),
}).strict();
export type UpdateLobbyOptions = z.infer<typeof updateLobbyOptionsSchema>;
export type LobbySnapshot = {
  roomId: string;
  revision: number;
  settings: LobbySettings;
  settingsRevision: number;
  adminPlayerId: string;
  match: SkyjoSnapshot | null;
  termination: MatchTermination | null;
  players: LobbyPlayer[];
  you: LobbyPlayer;
};
export type ApiError = { error: { code: string; message: string } };
