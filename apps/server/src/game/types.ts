import type { DeckCounts, SkyjoCommand, SkyjoRoundResult, SkyjoDrawnCard, SkyjoPhase, SkyjoSeat, SkyjoSnapshot } from "@ft/contracts";

export type StartMatchInput = {
  roomId: string;
  // Seats are ordered and use the lobby's authenticated player IDs.
  seats: readonly SkyjoSeat[];
  deckCounts?: DeckCounts;
};

export type ActiveMatch = {
  readonly matchId: string;
  readonly roomId: string;
  readonly isFinished: boolean;
  hasSeat(playerId: string): boolean;
  snapshotFor(playerId: string): SkyjoSnapshot;
  command(playerId: string, expectedRevision: number, command: SkyjoCommand): number;
};

type SkyjoPrivateSeat = SkyjoSeat & {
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
