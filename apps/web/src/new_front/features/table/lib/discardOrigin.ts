import type { SkyjoSnapshot } from "@ft/contracts";
import {
  BOARD_COLUMNS,
  CARD_GAP_PX,
  CARD_HEIGHT_RATIO,
  DISCARD_OFFSET_X_PX,
  MY_CARD_WIDTH_PX,
  OPPONENT_CARD_WIDTH_PX,
} from "../table.constants";
import type { MatchHistory, Point, SeatPlacement, TableLayout } from "../table.types";
import { heldOrigin } from "./heldOrigin";
import { findPlacedSlot } from "./placedSlot";

// Middle of a slot, in pixels from the middle of its board.
function slotOffset(slotIndex: number, seat: SeatPlacement): Point {
  const width = seat.isFeatured ? MY_CARD_WIDTH_PX : OPPONENT_CARD_WIDTH_PX;
  const stepX = (width + CARD_GAP_PX) * seat.scale;
  const stepY = (width * CARD_HEIGHT_RATIO + CARD_GAP_PX) * seat.scale;
  const column = slotIndex % BOARD_COLUMNS;
  const row = Math.floor(slotIndex / BOARD_COLUMNS);
  const middleColumn = (BOARD_COLUMNS - 1) / 2;
  return { x: (column - middleColumn) * stepX, y: (row - 1) * stepY };
}

// Where the card now on top of the discard comes from, in pixels from the discard pile:
// where it was held if it was thrown away, the slot it left if it was swapped.
// Null if it did not move.
export function discardOrigin(
  match: SkyjoSnapshot,
  history: MatchHistory,
  layout: TableLayout,
): Point | null {
  const { previousMatch } = history;
  const before = previousMatch?.public.phase;
  if (before?.kind !== "turn" || before.step !== "resolve-draw" || !previousMatch) return null;
  const now = match.public.phase;
  const discardX = DISCARD_OFFSET_X_PX * layout.featuredScale;
  if (now.kind === "turn" && now.step === "reveal") {
    const held = heldOrigin(history, layout);
    return { x: Math.round(held.x - discardX), y: held.y };
  }
  const seat = layout.seats.find(placed => placed.playerId === before.playerId);
  if (!seat) return null;
  // The card it replaced left from the slot the new one was placed on.
  const placed = findPlacedSlot(match, history);
  const slot = placed ? slotOffset(placed.slotIndex, seat) : { x: 0, y: 0 };
  return {
    x: Math.round(seat.table.x + slot.x - discardX),
    y: Math.round(seat.table.y + slot.y - layout.centerY),
  };
}
