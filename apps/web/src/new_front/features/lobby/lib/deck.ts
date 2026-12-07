import {
  CARD_VALUES,
  CARDS_PER_PLAYER,
  MAX_DECK_SIZE,
  type DeckCounts,
} from "@ft/contracts";
import { MAX_MATCH_PLAYERS } from "../lobby.constants";

// What was typed becomes a count the server accepts for one card: an empty field counts as 0.
export function clampCount(count: number): number {
  if (!Number.isFinite(count)) return 0;
  return Math.max(0, Math.min(MAX_DECK_SIZE, Math.trunc(count)));
}

export function isSameDeck(first: DeckCounts, second: DeckCounts): boolean {
  return CARD_VALUES.every(value => first[value] === second[value]);
}

// How many players a deck of this size can seat: a board each, and one card left on each pile.
export function seatedPlayers(total: number): number {
  const seats = Math.floor((total - 2) / CARDS_PER_PLAYER);
  return Math.max(0, Math.min(MAX_MATCH_PLAYERS, seats));
}
