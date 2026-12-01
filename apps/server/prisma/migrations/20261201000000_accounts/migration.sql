BEGIN;

CREATE EXTENSION IF NOT EXISTS citext;
CREATE TYPE "AvatarId" AS ENUM ('panda', 'fox', 'bluePanda', 'frog', 'monkey', 'pigeon', 'pinkPanda');

CREATE TABLE "Account" (
    "id" UUID PRIMARY KEY,
    "email" CITEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    "username" CITEXT NOT NULL UNIQUE,
    "avatarId" "AvatarId" NOT NULL DEFAULT 'panda'
);

CREATE TABLE "AccountSession" (
    "tokenHash" CHAR(64) PRIMARY KEY,
    "accountId" UUID NOT NULL REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX "AccountSession_accountId_idx" ON "AccountSession"("accountId");
CREATE INDEX "AccountSession_expiresAt_idx" ON "AccountSession"("expiresAt");

COMMIT;
