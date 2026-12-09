import type { Prisma, PrismaClient } from "@prisma/client";
import { randomInt } from "node:crypto";
import {
  CARD_VALUES, DEFAULT_AVATAR, type AvatarId, type PlayerProfile, type CreateLobbyInput, type CurrentMembership, type Departure, type JoinRoomInput,
  type LobbyAdmission, type LobbyMembership, type MatchTermination, type SkyjoCommand, type UpdateLobbyOptions,
} from "@ft/contracts";
import { createMatch } from "../game/match.js";
import { chooseBotCommand } from "../game/bot.js";
import type { ActiveMatch } from "../game/types.js";
import { LobbyError } from "./errors.js";
import { DEFAULT_LOBBY_SETTINGS, Lobby, Member } from "./lobby.js";
import { hashPassword, verifyPassword } from "../auth/password.js";

export type LobbyNotifications = {
  changed(roomId: string, revision: number): void;
  revoked(roomId: string, playerId: string, reason: Departure): void;
  destroyed(roomId: string, reason: "left" | "expired"): void;
  terminated(roomId: string, event: MatchTermination): void;
  snapshots(match: ActiveMatch): void;
};

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const newCode = () => Array.from({ length: 8 }, () => alphabet.charAt(randomInt(alphabet.length))).join("");
const missing = () => new LobbyError("LOBBY_NOT_FOUND", "This lobby no longer exists", 404);
const notMember = () => new LobbyError("NOT_A_MEMBER", "This membership is no longer active", 403);
function requireBotChangesAllowed(room: Lobby) {
  if (room.match && !room.match.isFinished) {
    throw new LobbyError("MATCH_IN_PROGRESS", "Bots can only be added or removed between matches", 409);
  }
}
type Entry = { room: Lobby; member: Member };
type PendingMatchResult = {
  finishedAt: Date;
  players: Prisma.MatchPlayerResultCreateManyMatchInput[];
  saving: boolean;
};

export type LobbyApplicant = {
  principal: string;
  profile: PlayerProfile;
  requireActive(): void;
};

export class LobbyService {
  private readonly rooms = new Map<string, Lobby>();
  private readonly byPrincipal = new Map<string, Entry>();
  // Retire the pending admission as well as the membership on a guest-to-account switch.
  private readonly admitting = new Map<string, Member>();
  private readonly defaultSettings;
  private readonly pendingResults = new Map<string, PendingMatchResult>();
  // Only practice matches have an entry. Their starting seats determine XP eligibility.
  private readonly botsByMatch = new WeakMap<ActiveMatch, readonly string[]>();

  constructor(
    private readonly notify: LobbyNotifications,
    private readonly db: PrismaClient,
    private readonly now = Date.now,
    disconnectGraceMs: number = DEFAULT_LOBBY_SETTINGS.disconnectGraceMs,
  ) {
    if (!Number.isSafeInteger(disconnectGraceMs) || disconnectGraceMs <= 0) throw new Error("Invalid disconnection grace period");
    this.defaultSettings = Object.freeze({ ...DEFAULT_LOBBY_SETTINGS, disconnectGraceMs });
  }

  private changed(room: Lobby) { this.notify.changed(room.id, ++room.revision); }

  private remove(room: Lobby, member: Member, reason: Departure) {
    if (member === room.admin) {
      if (reason === "kicked") throw new LobbyError("CANNOT_KICK_SELF", "Use Leave and disband to close your lobby", 409);
      this.rooms.delete(room.code);
      for (const player of room.members.values()) {
        if (player.principal !== null) this.byPrincipal.delete(player.principal);
        player.sockets.clear();
      }
      room.members.clear();
      room.match = null;
      room.termination = null;
      this.notify.destroyed(room.id, reason);
      return;
    }
    const match = room.match;
    const ended = match && !match.isFinished && match.hasSeat(member.id)
      ? { matchId: match.matchId, username: member.profile.username, reason } : null;
    room.members.delete(member.id);
    if (member.principal !== null) this.byPrincipal.delete(member.principal);
    member.sockets.clear();
    if (ended) { room.match = null; room.termination = ended; }
    this.notify.revoked(room.id, member.id, reason);
    if (ended) this.notify.terminated(room.id, ended);
    this.changed(room);
  }

  private expireRoom(room: Lobby, now: number) {
    const due = (member: Member) => member.expiresAt !== null && member.expiresAt <= now;
    if (due(room.admin)) { this.remove(room, room.admin, "expired"); return; }
    for (const member of room.members.values()) if (due(member)) this.remove(room, member, "expired");
  }

  expireDue() {
    const now = this.now();
    for (const room of this.rooms.values()) this.expireRoom(room, now);
  }

  tick() {
    this.expireDue();
    for (const room of this.rooms.values()) {
      const match = room.match;
      const botId = match?.turnPlayerId;
      if (!match || !botId || !this.botsByMatch.get(match)?.includes(botId)) continue;
      try {
        const view = match.snapshotFor(botId);
        const move = chooseBotCommand(view, room.settings.deckCounts);
        if (move) this.playCommand(room, match, botId, view.revision, move);
      } catch (error) {
        console.error("Could not play bot turn", match.matchId, error);
      }
    }
  }

  private liveRoom(code: string): Lobby {
    const room = this.rooms.get(code);
    if (!room) throw missing();
    this.expireRoom(room, this.now());
    if (!this.rooms.has(code)) throw missing();
    return room;
  }

  private currentEntry(principal: string) {
    const entry = this.byPrincipal.get(principal);
    if (entry) this.expireRoom(entry.room, this.now());
    return this.byPrincipal.get(principal);
  }

  private describe(room: Lobby, member: Member): CurrentMembership {
    return { code: room.code, roomId: room.id, playerId: member.id, name: room.name };
  }

  current(principal: string) {
    const entry = this.currentEntry(principal);
    return entry ? this.describe(entry.room, entry.member) : null;
  }
  listPublic() {
    this.expireDue();
    return [...this.rooms.values()].reverse().filter(room => room.visibility === "public").map(room => room.metadata());
  }
  lookup(code: string) { return this.liveRoom(code).metadata(); }

  private assertFree(principal: string) {
    if (this.currentEntry(principal)) throw new LobbyError("ALREADY_IN_LOBBY", "Leave your current lobby first", 409);
  }

  private async admit(applicant: LobbyApplicant, enter: (claimSeat: () => Member) => Promise<LobbyAdmission>) {
    const { principal } = applicant;
    this.assertFree(principal);
    if (this.admitting.has(principal)) throw new LobbyError("ADMISSION_PENDING", "Another lobby request is in progress", 409);
    const member = new Member(principal, applicant.profile);
    this.admitting.set(principal, member);
    // Login or logout can happen while a private lobby password is being checked.
    const claimSeat = () => {
      applicant.requireActive();
      if (this.admitting.get(principal) !== member) throw new LobbyError("IDENTITY_CHANGED", "Your identity changed", 409);
      this.assertFree(principal);
      member.expiresAt = this.now() + this.defaultSettings.disconnectGraceMs;
      return member;
    };
    try { return await enter(claimSeat); }
    finally { if (this.admitting.get(principal) === member) this.admitting.delete(principal); }
  }

  leaveForSignIn(principal: string) {
    this.admitting.delete(principal);
    const entry = this.currentEntry(principal);
    if (entry) this.remove(entry.room, entry.member, "left");
  }

  updateAvatar(principal: string, avatarId: AvatarId) {
    const entry = this.currentEntry(principal);
    const member = entry?.member ?? this.admitting.get(principal);
    if (!member || member.profile.avatarId === avatarId) return;
    member.profile.avatarId = avatarId;
    if (entry) this.changed(entry.room);
  }

  create(applicant: LobbyApplicant, input: CreateLobbyInput) {
    return this.admit(applicant, async claimSeat => {
      const hash = input.visibility === "private" ? await hashPassword(input.password) : null;
      const member = claimSeat();
      let code = newCode();
      while (this.rooms.has(code)) code = newCode();
      const room = new Lobby(code, input.name, input.visibility, hash, member, this.now(), this.defaultSettings);
      this.rooms.set(code, room);
      this.byPrincipal.set(applicant.principal, { room, member });
      return { ...this.describe(room, member), revision: room.revision };
    });
  }

  join(applicant: LobbyApplicant, code: string, input: JoinRoomInput) {
    return this.admit(applicant, async claimSeat => {
      const room = this.liveRoom(code);
      if (room.passwordHash && (!input.password || !await verifyPassword(input.password, room.passwordHash))) {
        throw new LobbyError("INVALID_PASSWORD", "A valid lobby password is required", 403);
      }
      // A password check yields. The invitation, administrator, roster and
      // principal must all still be valid in the same synchronous commit.
      if (this.liveRoom(code) !== room) throw missing();
      const member = claimSeat();
      room.addMember(member);
      this.byPrincipal.set(applicant.principal, { room, member });
      this.changed(room);
      return { ...this.describe(room, member), revision: room.revision };
    });
  }

  private requireMember(principal: string, code: string, playerId: string): Entry {
    const room = this.liveRoom(code);
    const member = room.members.get(playerId);
    if (!member || member.principal !== principal) throw notMember();
    return { room, member };
  }

  state(principal: string, code: string, playerId: string) {
    const { room, member } = this.requireMember(principal, code, playerId);
    return room.snapshot(member);
  }
  leave(principal: string, code: string, playerId: string) {
    const { room, member } = this.requireMember(principal, code, playerId);
    this.remove(room, member, "left");
  }
  addBot(principal: string, code: string, playerId: string) {
    const { room, member } = this.requireMember(principal, code, playerId);
    if (member !== room.admin) throw new LobbyError("FORBIDDEN", "Only the administrator can add bots", 403);
    requireBotChangesAllowed(room);
    let number = 1;
    while (room.hasUsername(`Bot ${number}`)) number++;
    room.addMember(new Member(null, { username: `Bot ${number}`, avatarId: DEFAULT_AVATAR }));
    this.changed(room);
  }
  kick(principal: string, code: string, playerId: string, targetId: string) {
    const { room, member } = this.requireMember(principal, code, playerId);
    if (member !== room.admin) throw new LobbyError("FORBIDDEN", "Only the administrator can kick players", 403);
    const target = room.members.get(targetId);
    if (!target) throw new LobbyError("PLAYER_NOT_FOUND", "Player is not in this lobby", 404);
    if (target.isBot) requireBotChangesAllowed(room);
    this.remove(room, target, "kicked");
  }

  connect(principal: string, ref: LobbyMembership, socketId: string) {
    const { room, member } = this.requireMember(principal, ref.code, ref.playerId);
    if (ref.roomId !== room.id) throw notMember();
    const first = !member.connected;
    member.sockets.add(socketId);
    member.expiresAt = null;
    if (first) this.changed(room);
    return room.match?.matchId ?? null;
  }
  disconnect(ref: LobbyMembership, socketId: string) {
    const room = this.rooms.get(ref.code);
    if (!room || room.id !== ref.roomId) return;
    const member = room.members.get(ref.playerId);
    if (!member || !member.sockets.delete(socketId) || member.connected) return;
    member.expiresAt = this.now() + room.settings.disconnectGraceMs;
    this.changed(room);
  }

  updateOptions(principal: string, code: string, playerId: string, input: UpdateLobbyOptions) {
    const { room, member } = this.requireMember(principal, code, playerId);
    if (member !== room.admin) throw new LobbyError("FORBIDDEN", "Only the administrator can edit the deck", 403);
    if (room.match && !room.match.isFinished) throw new LobbyError("MATCH_IN_PROGRESS", "Deck editing is locked during a match", 409);
    if (input.expectedSettingsRevision !== room.settingsRevision) {
      throw new LobbyError("STALE_SETTINGS", "Another tab saved a newer deck. Review its changes before saving.", 409);
    }
    const deckPeek = input.deckPeek ?? room.settings.deckPeek;
    const sameCounts = CARD_VALUES.every(value => input.deckCounts[value] === room.settings.deckCounts[value]);
    if (sameCounts && deckPeek === room.settings.deckPeek) return;
    room.setDeckOptions(input.deckCounts, deckPeek);
    this.changed(room);
  }

  start(principal: string, code: string, playerId: string) {
    const { room, member } = this.requireMember(principal, code, playerId);
    if (member !== room.admin) throw new LobbyError("FORBIDDEN", "Only the administrator can start a match", 403);
    if (room.match && !room.match.isFinished) return { matchId: room.match.matchId };
    if (room.members.size < 2) throw new LobbyError("PLAYER_COUNT", "At least two players are required", 409);
    const players = [...room.members.values()];
    if (players.some(player => !player.isBot && !player.connected)) {
      throw new LobbyError("PLAYERS_OFFLINE", "Every human player must be connected to start", 409);
    }
    const seats = players.map(member => ({ playerId: member.id, profile: member.profile }));
    room.match = createMatch({ roomId: room.id, seats, deckCounts: room.settings.deckCounts, deckPeek: room.settings.deckPeek });
    const bots = players.filter(player => player.isBot).map(player => player.id);
    if (bots.length) {
      this.botsByMatch.set(room.match, bots);
      this.revealBotSetup(room, room.match);
    }
    room.termination = null;
    this.changed(room);
    this.notify.snapshots(room.match);
    return { matchId: room.match.matchId };
  }

  // Finish bot setup before broadcasting a new deal so humans see one playable revision.
  private revealBotSetup(room: Lobby, match: ActiveMatch) {
    for (const botId of this.botsByMatch.get(match) ?? []) {
      for (let i = 0; i < 2; i++) {
        const view = match.snapshotFor(botId);
        const reveal = chooseBotCommand(view, room.settings.deckCounts);
        if (reveal) match.command(botId, view.revision, reveal);
      }
    }
  }

  private socketMatch(ref: LobbyMembership, socketId: string, matchId: string) {
    const room = this.liveRoom(ref.code);
    if (room.id !== ref.roomId || !room.members.get(ref.playerId)?.sockets.has(socketId)) throw notMember();
    if (!room.match || room.match.matchId !== matchId) throw new LobbyError("MATCH_NOT_FOUND", "This match is unavailable", 404);
    return { room, match: room.match };
  }
  subscribe(ref: LobbyMembership, socketId: string, matchId: string) {
    return this.socketMatch(ref, socketId, matchId).match.snapshotFor(ref.playerId);
  }

  private completedResult(room: Lobby, match: ActiveMatch): PendingMatchResult {
    const results = match.results();
    const players = results.flatMap(result => {
      const member = room.members.get(result.playerId);
      // Guests affect the ranking but do not earn persistent XP.
      if (!member?.principal?.startsWith("account:")) return [];

      return [{
        accountId: member.principal.slice("account:".length),
        score: result.score,
        rank: 1 + results.filter(other => other.score < result.score).length,
        xpAwarded: Math.max(0, 100 - result.score),
      }];
    });
    return { finishedAt: new Date(this.now()), players, saving: false };
  }

  private async saveMatchResults(matchId: string, result: PendingMatchResult) {
    if (result.saving) return;
    result.saving = true;
    try {
      await this.db.$transaction(async tx => {
        // The match ID makes retries safe even if a previous commit was not acknowledged.
        const { count } = await tx.matchResult.createMany({
          data: { id: matchId, finishedAt: result.finishedAt }, skipDuplicates: true,
        });
        if (count === 0) return;

        for (const player of result.players) {
          await tx.matchPlayerResult.create({ data: { matchId, ...player } });
          await tx.account.update({
            where: { id: player.accountId }, data: { xp: { increment: player.xpAwarded } },
          });
        }
      });
      this.pendingResults.delete(matchId);
    } catch (error) {
      console.error("Could not save match results", matchId, error);
    } finally {
      result.saving = false;
    }
  }

  async retryMatchResults() {
    await Promise.all([...this.pendingResults].map(([id, result]) => this.saveMatchResults(id, result)));
  }

  private playCommand(room: Lobby, match: ActiveMatch, playerId: string, revision: number, move: SkyjoCommand) {
    match.command(playerId, revision, move);
    if (move.type === "next-round") this.revealBotSetup(room, match);
    if (match.isFinished) {
      if (!this.botsByMatch.has(match)) {
        this.pendingResults.set(match.matchId, this.completedResult(room, match));
      }
      this.changed(room);
    }
    this.notify.snapshots(match);
    return match.revision;
  }

  async command(ref: LobbyMembership, socketId: string, matchId: string, revision: number, move: SkyjoCommand): Promise<number> {
    const { room, match } = this.socketMatch(ref, socketId, matchId);
    const next = this.playCommand(room, match, ref.playerId, revision, move);
    const result = this.pendingResults.get(matchId);
    if (result) await this.saveMatchResults(matchId, result);
    return next;
  }
}
