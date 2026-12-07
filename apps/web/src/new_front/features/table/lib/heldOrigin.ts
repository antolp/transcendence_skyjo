import { DECK_OFFSET_X_PX, HAND_OFFSET_X_PX, HAND_OFFSET_Y_PX } from "../table.constants";
import type { MatchHistory, Point } from "../table.types";

// Where the card a player was just holding stood on screen, in pixels from the middle of
// the piles. The viewer's card was shown in hand. Another player's card is never shown,
// so it leaves from the pile it was taken from: the deck if the deck got smaller.
export function heldOrigin(history: MatchHistory, viewerId: string | null, scale: number): Point {
  const { previousMatch, olderMatch } = history;
  const holder = previousMatch?.public.phase;
  if (holder?.kind === "turn" && holder.playerId === viewerId) {
    return { x: Math.round(HAND_OFFSET_X_PX * scale), y: Math.round(HAND_OFFSET_Y_PX * scale) };
  }
  const countBefore = olderMatch?.public.drawPileCount;
  const countAfter = previousMatch?.public.drawPileCount;
  const tookFromDiscard = countBefore !== undefined && countBefore === countAfter;
  return { x: tookFromDiscard ? 0 : Math.round(DECK_OFFSET_X_PX * scale), y: 0 };
}
