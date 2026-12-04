import { createHash, randomBytes } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import type { AvatarId, LoginInput, PlayerProfile, RegistrationInput } from "@ft/contracts";
import type { GuestAuth } from "../guest.js";
import { LobbyError } from "../lobby/errors.js";
import { hashPassword, verifyPassword } from "./password.js";

export const SESSION_COOKIE = "__Host-skyjo_session";
export const SESSION_LIFETIME_MS = 14 * 24 * 60 * 60 * 1000;
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const accountFields = { id: true, email: true, username: true, avatarId: true, xp: true } as const satisfies Prisma.AccountSelect;
type SelectedAccount = Prisma.AccountGetPayload<{ select: typeof accountFields }>;

export type AccountIdentity = {
  kind: "account";
  principal: string;
  accountId: string;
  email: string;
  profile: PlayerProfile;
  xp: number;
  tokenHash: string;
  expiresAt: number;
};

export type Identity = { kind: "guest"; principal: string } | AccountIdentity;

function sessionToken(cookie: string | undefined) {
  const prefix = SESSION_COOKIE + "=";
  return cookie?.split(/;\s*/).find(part => part.startsWith(prefix))?.slice(prefix.length);
}

function accountIdentity(account: SelectedAccount, tokenHash: string, expiresAt: Date): AccountIdentity {
  return {
    kind: "account", principal: "account:" + account.id, accountId: account.id, email: account.email, tokenHash,
    expiresAt: expiresAt.getTime(), profile: { username: account.username, avatarId: account.avatarId },
    xp: account.xp,
  };
}


//Account authentication and session lifecycle manager
//
//Resolves account and guest identities, handles account registration,
//  login, logout, and profile updates, and enforces session validity.
//
//Tracks revoked sessions in memory so previously resolved identities can be 
//  rejected without additional database queries
export class Accounts {
  // Requests that resolved a session before logout still have to check its validity.
  private readonly ended = new Map<string, number>();

  constructor(readonly guests: GuestAuth, private readonly db: PrismaClient, private readonly now = Date.now) {}

  active(identity: Identity) {
    return identity.kind === "guest" || (identity.expiresAt > this.now() && !this.ended.has(identity.tokenHash));
  }

  requireActive(identity: Identity) {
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

  async resolve(cookie: string | undefined, guestToken: unknown, purpose: "request" | "session" = "request"): Promise<Identity> {
    const identity = await this.resolveAccount(sessionToken(cookie));
    if (identity) {
      // A stale guest tab must refresh before it acts on the shared account cookie.
      if (guestToken !== undefined && purpose === "request") {
        throw new LobbyError("IDENTITY_CHANGED", "Refresh your current session", 409);
      }
      return identity;
    }
    if (!guestToken) throw new LobbyError("UNAUTHORIZED", "Your session has ended", 401);
    return { kind: "guest", principal: this.guests.resolve(guestToken) };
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

// An unknown email still incurs one password derivation
const DUMMY_PASSWORD_HASH = "scrypt-32768-8-3:" + "00".repeat(16) + ":" + "00".repeat(32);
