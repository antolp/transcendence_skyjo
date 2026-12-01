import { createHash, randomBytes } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import type { AvatarId, LoginInput, PlayerProfile, RegistrationInput } from "@ft/contracts";
import { LobbyError } from "../lobby/errors.js";
import { hashPassword, verifyPassword } from "./password.js";

export const SESSION_LIFETIME_MS = 14 * 24 * 60 * 60 * 1000;
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const accountFields = { id: true, username: true, avatarId: true } as const;

export type AccountIdentity = {
  kind: "account";
  principal: string;
  accountId: string;
  profile: PlayerProfile;
  tokenHash: string;
  expiresAt: number;
};

function accountIdentity(account: PlayerProfile & { id: string }, tokenHash: string, expiresAt: Date): AccountIdentity {
  return {
    kind: "account", principal: "account:" + account.id, accountId: account.id, tokenHash,
    expiresAt: expiresAt.getTime(), profile: { username: account.username, avatarId: account.avatarId },
  };
}

export class Accounts {
  // Requests that resolved a session before logout still have to check its validity.
  private readonly ended = new Map<string, number>();

  constructor(private readonly db: PrismaClient, private readonly now = Date.now) {}

  active(identity: AccountIdentity) {
    return identity.expiresAt > this.now() && !this.ended.has(identity.tokenHash);
  }

  requireActive(identity: AccountIdentity) {
    if (!this.active(identity)) throw new LobbyError("UNAUTHORIZED", "Your session has ended", 401);
  }

  async resolveAccount(token: string | undefined): Promise<AccountIdentity | null> {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const session = await this.db.accountSession.findUnique({
      where: { tokenHash: digest(token) },
      select: { tokenHash: true, expiresAt: true, account: { select: accountFields } },
    });
    if (!session) return null;
    const identity = accountIdentity(session.account, session.tokenHash, session.expiresAt);
    return this.active(identity) ? identity : null;
  }

  private newSession() {
    const token = randomBytes(32).toString("hex");
    return { token, row: { tokenHash: digest(token), expiresAt: new Date(this.now() + SESSION_LIFETIME_MS) } };
  }

  async register(input: RegistrationInput) {
    const passwordHash = await hashPassword(input.password);
    const { token, row } = this.newSession();
    try {
      // The nested insert commits the account and its first session together.
      const account = await this.db.account.create({
        data: { email: input.email, username: input.username, avatarId: input.avatarId, passwordHash, sessions: { create: row } },
        select: accountFields,
      });
      return { token, identity: accountIdentity(account, row.tokenHash, row.expiresAt) };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new LobbyError("ACCOUNT_TAKEN", "That email or username is already in use", 409);
      }
      throw error;
    }
  }

  async login(input: LoginInput) {
    const account = await this.db.account.findUnique({
      where: { email: input.email }, select: { id: true, passwordHash: true },
    });
    const correct = await verifyPassword(input.password, account?.passwordHash ?? DUMMY_PASSWORD_HASH);
    if (!account || !correct) throw new LobbyError("INVALID_CREDENTIALS", "Incorrect email or password", 401);
    const { token, row } = this.newSession();
    const session = await this.db.accountSession.create({
      data: { accountId: account.id, ...row }, select: { account: { select: accountFields } },
    });
    return { token, identity: accountIdentity(session.account, row.tokenHash, row.expiresAt) };
  }

  async logout(identity: AccountIdentity) {
    await this.db.accountSession.deleteMany({ where: { tokenHash: identity.tokenHash } });
    this.ended.set(identity.tokenHash, identity.expiresAt);
  }

  async saveAvatar(identity: AccountIdentity, avatarId: AvatarId) {
    this.requireActive(identity);
    await this.db.account.update({ where: { id: identity.accountId }, data: { avatarId }, select: { id: true } });
  }

  async pruneExpired() {
    const now = this.now();
    for (const [hash, expiry] of this.ended) if (expiry <= now) this.ended.delete(hash);
    await this.db.accountSession.deleteMany({ where: { expiresAt: { lte: new Date(now) } } });
  }
}

// An unknown email still incurs one password derivation.
const DUMMY_PASSWORD_HASH = "scrypt-32768-8-3:" + "00".repeat(16) + ":" + "00".repeat(32);
