import type { SkyjoSnapshot } from "@ft/contracts";
import type { CardFace } from "../../shared/shared.types";
import type { TranslationKey, TranslationValues } from "../../shared/i18n/translations";

export type Point = { x: number; y: number };
export type NameSide = "below" | "above" | "before";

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
  "carry-x": string;
  "carry-y": string;
  "deal-seat": number;
  "deal-seats": number;
};

// The state of the match just before its current phase.
export type MatchHistory = {
  previousMatch: SkyjoSnapshot | null;
};

// The card a player is holding, as drawn beside their head.
export type HandView = {
  playerId: string;
  isMine: boolean;
  username: string;
  face: CardFace;
  point: Point;
  scale: number;
  // -1 when the card stands on the left of the head, 1 on the right (before RTL mirroring).
  side: -1 | 1;
  // Where it comes from, in pixels from its place; null when it was already held.
  from: Point | null;
  flipsIn: boolean;
  arrivalKey: string;
};

// The slot a player just put a card on.
export type PlacedSlot = { playerId: string; slotIndex: number };

// A player's jump to the slot just played. seatX (head to board) is mirrored with the page,
// slotX (board to slot) is not.
export type Leap = { playerId: string; seatX: number; slotX: number; y: number };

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
