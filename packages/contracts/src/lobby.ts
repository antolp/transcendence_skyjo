import { z } from "zod";
import { usernameSchema, type PlayerProfile } from "./profile.js";
import { deckCountsSchema, type DeckCounts, type SkyjoSnapshot } from "./skyjo.js";

export const ROOM_CAPACITY = 8;
export const lobbyCodeSchema = z.string().trim()
  .regex(/^[A-Za-z0-9]{8}$/, "Enter the eight-character lobby code").toUpperCase();
const nameSchema = z.string().trim().min(1).max(60).regex(/^[^\p{Cc}]+$/u, "Use a single-line lobby name");
const passwordSchema = z.string().min(1).max(128).regex(/\S/u, "Enter a lobby password");
// Accounts use their stored profile. Guests supply a username when entering a lobby.
const guestFields = { username: usernameSchema.optional() };
const fields = { name: nameSchema, ...guestFields };
export const createLobbySchema = z.discriminatedUnion("visibility", [
  z.object({ ...fields, visibility: z.literal("public") }).strict(),
  z.object({ ...fields, visibility: z.literal("private"), password: passwordSchema }).strict(),
]);
export const joinRoomSchema = z.object({ ...guestFields, password: passwordSchema.optional() }).strict();
export const emptyBodySchema = z.object({}).strict();
export const playerIdSchema = z.string().uuid();
export const kickPlayerSchema = z.object({ playerId: playerIdSchema }).strict();

export const guestTokenSchema = z.string().regex(/^v1\.[a-f0-9]{32}\.[a-f0-9]{64}$/);
export const joinLobbySchema = z.object({
  roomId: z.string().uuid(), code: lobbyCodeSchema, playerId: playerIdSchema,
}).strict();

export type CreateLobbyInput = z.infer<typeof createLobbySchema>;
export type JoinRoomInput = z.infer<typeof joinRoomSchema>;
export type LobbyMembership = z.infer<typeof joinLobbySchema>;
export type CurrentMembership = LobbyMembership & { name: string };
export type SessionInfo = (
  | { kind: "guest" }
  | { kind: "account"; profile: PlayerProfile; email: string; xp: number }
) & {
  membership: CurrentMembership | null;
};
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
export type LobbyPlayer = PlayerProfile & { id: string; isAdmin: boolean; isBot: boolean; connected: boolean };
export type LobbyChangedEvent = { revision: number };
export type LobbySettings = Readonly<{
  capacity: number;
  disconnectGraceMs: number;
  deckCounts: DeckCounts;
  deckPeek: boolean;
}>;
export const updateLobbyOptionsSchema = z.object({
  deckCounts: deckCountsSchema,
  deckPeek: z.boolean().optional(),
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
export const API_ERROR_MODE_HEADER = "X-Skyjo-Error-Mode";
