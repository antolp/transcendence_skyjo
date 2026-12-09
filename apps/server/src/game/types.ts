import type { DeckCounts, PlayerProfile, SkyjoCommand, SkyjoRoundResult, SkyjoDrawnCard, SkyjoPhase, SkyjoSnapshot } from "@ft/contracts";

type MatchPlayer = { playerId: string; profile: Readonly<PlayerProfile> };

export type StartMatchInput = {
  roomId: string;
  // The lobby owns the profile. A seat reads it when producing a snapshot.
  seats: readonly MatchPlayer[];
  deckCounts?: DeckCounts;
  deckPeek?: boolean;
};

export type ActiveMatch = {
  readonly matchId: string;
  readonly roomId: string;
  readonly revision: number;
  readonly turnPlayerId: string | null;
  readonly isFinished: boolean;
  results(): { playerId: string; score: number }[];
  hasSeat(playerId: string): boolean;
  snapshotFor(playerId: string): SkyjoSnapshot;
  command(playerId: string, expectedRevision: number, command: SkyjoCommand): number;
};

type SkyjoPrivateSeat = MatchPlayer & {
  // Row-major slots. Null marks a removed card.
  board: ({ value: number; revealed: boolean } | null)[];
  totalScore: number;
};

// Authoritative server state, including values of face-down cards and both piles.
export type SkyjoPrivateState = {
  matchId: string;
  roomId: string;
  revision: number;
  roundNumber: number;
  phase: SkyjoPhase;
  seats: SkyjoPrivateSeat[];
  drawPile: number[];
  discardPile: number[];
  finisherId: string | null;
  history: SkyjoRoundResult[];
  pendingDraw: (SkyjoDrawnCard & { playerId: string }) | null;
};
