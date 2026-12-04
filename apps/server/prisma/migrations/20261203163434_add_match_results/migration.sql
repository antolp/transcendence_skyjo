-- AlterTable
ALTER TABLE "Account" ADD COLUMN     "xp" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "MatchResult" (
    "id" UUID NOT NULL,
    "finishedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MatchResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MatchPlayerResult" (
    "id" UUID NOT NULL,
    "matchId" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "score" INTEGER NOT NULL,
    "rank" INTEGER NOT NULL,
    "xpAwarded" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MatchPlayerResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MatchPlayerResult_accountId_createdAt_idx" ON "MatchPlayerResult"("accountId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "MatchPlayerResult_matchId_accountId_key" ON "MatchPlayerResult"("matchId", "accountId");

-- AddForeignKey
ALTER TABLE "MatchPlayerResult" ADD CONSTRAINT "MatchPlayerResult_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "MatchResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchPlayerResult" ADD CONSTRAINT "MatchPlayerResult_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
