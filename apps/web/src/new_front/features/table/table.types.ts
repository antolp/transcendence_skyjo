import type { SkyjoSnapshot } from "@ft/contracts";
import type { TranslationKey, TranslationValues } from "../../shared/i18n/translations";

export type Point = { x: number; y: number };
export type NameSide = "below" | "above" | "inline";

export type SeatPlacement = {
  playerId: string;
  isFeatured: boolean;
  table: Point;
  head: Point;
  scale: number;
  nameSide: NameSide;
  tableDepth: number;
  headDepth: number;
};

export type TableLayout = {
  seats: readonly SeatPlacement[];
  centerY: number;
  featuredScale: number;
};

// For one board: the way from its middle to the deck and to the card last held, and the seat's rank
// in the deal. Passed to the style sheets as CSS variables.
export type BoardVars = {
  "deal-x": string;
  "deal-y": string;
  "held-x": string;
  "held-y": string;
  "deal-seat": number;
  "deal-seats": number;
};

// The two last states of the match before its current phase.
export type MatchHistory = {
  previousMatch: SkyjoSnapshot | null;
  olderMatch: SkyjoSnapshot | null;
};

// The slot a player just put a card on.
export type PlacedSlot = { playerId: string; slotIndex: number };

export type EllipseRadii = { x: number; bottom: number; top: number; topLimit: number };

export type Message = { key: TranslationKey; values?: TranslationValues };

// What the viewer may do right now, worked out from the server snapshot.
export type TurnView = {
  slotAction: "reveal" | "swap" | null;
  canDrawDeck: boolean;
  canDrawDiscard: boolean;
  canDiscardHeld: boolean;
  // True when the game is waiting for the viewer.
  isMyMove: boolean;
  banner: Message;
  hint: Message;
};
