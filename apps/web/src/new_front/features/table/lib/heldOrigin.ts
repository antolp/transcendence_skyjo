import type { MatchHistory, Point, TableLayout } from "../table.types";
import { handPoint } from "./handPoint";

// Where the card a player was just holding stood: beside that player's head.
// In pixels from the middle of the centre (the point between the two piles).
export function heldOrigin(history: MatchHistory, layout: TableLayout): Point {
  const holder = history.previousMatch?.public.phase;
  const holderId = holder?.kind === "turn" ? holder.playerId : null;
  const seat = layout.seats.find(placed => placed.playerId === holderId);
  if (!seat) return { x: 0, y: 0 };
  const hand = handPoint(seat);
  return { x: hand.x, y: hand.y - layout.centerY };
}
