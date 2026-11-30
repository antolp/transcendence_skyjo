import { randomUUID } from "node:crypto";
import { ROOM_CAPACITY, STANDARD_DECK_COUNTS, type CreateLobbyInput, type DeckCounts,
  type LobbyMetadata, type LobbyPlayer, type LobbySettings, type LobbySnapshot, type MatchTermination } from "@ft/contracts";
import type { ActiveMatch } from "../game/types.js";

export const DEFAULT_LOBBY_SETTINGS: LobbySettings = Object.freeze({
  capacity: ROOM_CAPACITY, disconnectGraceMs: 120_000, deckCounts: STANDARD_DECK_COUNTS,
});

export class Member {
  readonly id = randomUUID();
  readonly sockets = new Set<string>();
  expiresAt: number | null;
  constructor(readonly principal: string, readonly username: string, deadline: number) {
    this.expiresAt = deadline;
  }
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

  setDeckCounts(counts: DeckCounts) {
    this.settings = Object.freeze({ ...this.settings, deckCounts: Object.freeze({ ...counts }) });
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
      id: member.id, username: member.username, isAdmin: member === this.admin, connected: member.connected,
    });
    return {
      roomId: this.id, revision: this.revision, adminPlayerId: this.admin.id,
      settings: this.settings, settingsRevision: this.settingsRevision,
      players: Array.from(this.members.values(), publicPlayer), you: publicPlayer(viewer),
      match: this.match?.snapshotFor(viewer.id) ?? null, termination: this.termination,
    };
  }
}
