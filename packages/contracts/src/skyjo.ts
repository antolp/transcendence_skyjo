import { z } from "zod";
import type { PlayerProfile } from "./profile.js";

export const SKYJO_BOARD_ROWS = 3;
export const SKYJO_BOARD_COLUMNS = 4;
export const CARDS_PER_PLAYER = SKYJO_BOARD_ROWS * SKYJO_BOARD_COLUMNS;
export const CARD_VALUES = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export type CardValue = typeof CARD_VALUES[number];
export type DeckCounts = Readonly<Record<CardValue, number>>;

export const STANDARD_DECK_COUNTS: DeckCounts = Object.freeze({
  "-2": 5, "-1": 10, 0: 15, 1: 10, 2: 10, 3: 10, 4: 10, 5: 10,
  6: 10, 7: 10, 8: 10, 9: 10, 10: 10, 11: 10, 12: 10,
});
export const MAX_DECK_SIZE = 500;

export function deckSize(counts: DeckCounts): number {
  return CARD_VALUES.reduce<number>((total, value) => total + counts[value], 0);
}


//Deal each board and leave one card in each pile
export function minimumDeckSize(players: number): number {
  return players * CARDS_PER_PLAYER + 2;
}

const count = z.number().int().min(0).max(MAX_DECK_SIZE);
const countFields = Object.fromEntries(CARD_VALUES.map(value => [value, count])) as Record<CardValue, typeof count>;
export const deckCountsSchema = z.object(countFields).strict().refine(counts => {
  const total = deckSize(counts);
  return total >= minimumDeckSize(2) && total <= MAX_DECK_SIZE;
}, `Use between ${minimumDeckSize(2)} and ${MAX_DECK_SIZE} cards.`);

export type SkyjoSeat = PlayerProfile & { playerId: string };

export type SkyjoPhase =
  | { kind: "setup" }
  | { kind: "turn"; playerId: string; step: "draw" | "resolve-draw" | "reveal" }
  | { kind: "round-end" }
  | { kind: "match-end" };

export type SkyjoPublicCard =
  | { kind: "hidden"; value?: never }
  | { kind: "revealed"; value: number }
  | { kind: "removed"; value?: never };

export type SkyjoPublicSeat = SkyjoSeat & {
  // Row-major slots. A removed card keeps its slot.
  board: readonly SkyjoPublicCard[];
  totalScore: number;
  currentTotal: number;
};

export type SkyjoRoundResult = {
  roundNumber: number;
  finisherId: string;
  scores: readonly { playerId: string; raw: number; awarded: number }[];
};

export type SkyjoPublicState = {
  roundNumber: number;
  phase: SkyjoPhase;
  seats: readonly SkyjoPublicSeat[];
  drawPileCount: number;
  discardTop: number | null;
  finisherId: string | null;
  history: readonly SkyjoRoundResult[];
};

const drawSourceSchema = z.enum(["deck", "discard"]);

export type SkyjoDrawnCard = {
  source: z.infer<typeof drawSourceSchema>;
  value: number;
};

export type SkyjoSeatState = {
  playerId: string;
  deckTop: number | null;
  // Null when the viewing seat has no pending draw.
  drawnCard: SkyjoDrawnCard | null;
};

export type SkyjoSnapshot = {
  matchId: string;
  roomId: string;
  revision: number;
  public: SkyjoPublicState;
  // Spectators receive the public board and a null viewer state.
  you: SkyjoSeatState | null;
};

export type StartMatchResult = { matchId: string };

const slotIndexSchema = z.number().int().nonnegative()
  .max(SKYJO_BOARD_ROWS * SKYJO_BOARD_COLUMNS - 1);

const skyjoCommandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("reveal"), slotIndex: slotIndexSchema }).strict(),
  z.object({ type: z.literal("draw"), source: drawSourceSchema }).strict(),
  z.object({ type: z.literal("swap"), slotIndex: slotIndexSchema }).strict(),
  z.object({ type: z.literal("discard") }).strict(),
  z.object({ type: z.literal("next-round") }).strict(),
]);
export type SkyjoCommand = z.infer<typeof skyjoCommandSchema>;

export const gameSubscribeSchema = z.object({ matchId: z.string().min(1) }).strict();
export type GameSubscribeRequest = z.infer<typeof gameSubscribeSchema>;

export const gameCommandSchema = gameSubscribeSchema.extend({
  expectedRevision: z.number().int().nonnegative(),
  command: skyjoCommandSchema,
});
export type GameCommandRequest = z.infer<typeof gameCommandSchema>;
