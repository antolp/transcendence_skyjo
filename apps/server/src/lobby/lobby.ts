import { randomUUID } from "node:crypto";
import { ROOM_CAPACITY, STANDARD_DECK_COUNTS, type CreateLobbyInput, type DeckCounts,
  type PlayerProfile, type LobbyMetadata, type LobbyPlayer, type LobbySettings, type LobbySnapshot, type MatchTermination } from "@ft/contracts";
import type { ActiveMatch } from "../game/types.js";
import { LobbyError } from "./errors.js";

export const DEFAULT_LOBBY_SETTINGS: LobbySettings = Object.freeze({
  capacity: ROOM_CAPACITY, disconnectGraceMs: 120_000, deckCounts: STANDARD_DECK_COUNTS, deckPeek: false,
});

export class Member {
  readonly id = randomUUID();
  readonly sockets = new Set<string>();
  expiresAt: number | null = null;
  // Only human members have an authenticated principal.
  constructor(readonly principal: string | null, readonly profile: PlayerProfile) {}
  get isBot() { return this.principal === null; }
  get connected() { return this.sockets.size > 0; }
}

export class Lobby {
  readonly id = randomUUID();
  readonly members: Map<string, Member>;
  revision = 1;
  settingsRevision = 0;
  settings: LobbySettings;
  match: ActiveMatch | null = null;
  termination: MatchTermination | null = null;

  constructor(
    readonly code: string, readonly name: string, readonly visibility: CreateLobbyInput["visibility"],
    readonly passwordHash: string | null, readonly admin: Member, readonly createdAt: number,
    defaults: LobbySettings,
  ) {
    this.members = new Map([[admin.id, admin]]);
    this.settings = Object.freeze({ ...defaults, deckCounts: Object.freeze({ ...defaults.deckCounts }) });
  }

  hasUsername(username: string) {
    const name = username.toLowerCase();
    return [...this.members.values()].some(member => member.profile.username.toLowerCase() === name);
  }

  addMember(member: Member) {
    if (this.members.size >= this.settings.capacity) throw new LobbyError("ROOM_FULL", "This lobby is full", 409);
    if (this.hasUsername(member.profile.username)) throw new LobbyError("USERNAME_TAKEN", "That username is already in use", 409);
    this.members.set(member.id, member);
  }

  setDeckOptions(counts: DeckCounts, deckPeek: boolean) {
    this.settings = Object.freeze({ ...this.settings, deckPeek, deckCounts: Object.freeze({ ...counts }) });
    this.settingsRevision++;
  }

  metadata(): LobbyMetadata {
    return {
      roomId: this.id, code: this.code, name: this.name, visibility: this.visibility,
      createdAt: new Date(this.createdAt).toISOString(), playerCount: this.members.size,
      matchStatus: !this.match ? "waiting" : this.match.isFinished ? "finished" : "playing",
    };
  }

  snapshot(viewer: Member): LobbySnapshot {
    const publicPlayer = (member: Member): LobbyPlayer => ({
      id: member.id, ...member.profile, isAdmin: member === this.admin, isBot: member.isBot,
      connected: member.isBot || member.connected,
    });
    return {
      roomId: this.id, revision: this.revision, adminPlayerId: this.admin.id,
      settings: this.settings, settingsRevision: this.settingsRevision,
      players: Array.from(this.members.values(), publicPlayer), you: publicPlayer(viewer),
      match: this.match?.snapshotFor(viewer.id) ?? null, termination: this.termination,
    };
  }
}
