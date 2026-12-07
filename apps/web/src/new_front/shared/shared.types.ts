import type { SkyjoPublicCard } from "@ft/contracts";

export type StageSize = { width: number; height: number };

// What a card slot can show: a board card, the back of the deck, or an empty pile.
export type CardFace = SkyjoPublicCard | { kind: "back" } | { kind: "empty" };
// How the cards of a board arrive right now: all dealt from the deck, or one of them
// placed from where it was held.
export type CardArrival = { kind: "deal" } | { kind: "place"; slotIndex: number } | null;

export type CardSize = "mine" | "opponent" | "pile" | "held" | "hand";

export type PinLayer = "field" | "table" | "cards" | "heads" | "center" | "hud";
export type PinMotion = { durationS: number; easing: "linear" | "ease-in-out" };

export type IconName =
  | "close"
  | "back"
  | "copy"
  | "leave"
  | "refresh"
  | "sound"
  | "muted"
  | "sliders"
  | "plus"
  | "minus"
  | "previous"
  | "next";
