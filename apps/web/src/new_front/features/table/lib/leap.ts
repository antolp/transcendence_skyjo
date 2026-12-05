import {
  BOARD_COLUMNS,
  CARD_GAP_PX,
  CARD_HEIGHT_RATIO,
  LEAP_LANDING_PX,
  MY_LEAP_LANDING_PX,
  MY_CARD_WIDTH_PX,
  OPPONENT_CARD_WIDTH_PX,
} from "../table.constants";
import type { Leap, PlacedSlot, Point, SeatPlacement, TableLayout } from "../table.types";

// Middle of a slot, in pixels from the middle of its board. Boards are never mirrored.
function slotOffset(seat: SeatPlacement, slotIndex: number): Point {
  const cardWidth = seat.isFeatured ? MY_CARD_WIDTH_PX : OPPONENT_CARD_WIDTH_PX;
  const stepX = (cardWidth + CARD_GAP_PX) * seat.scale;
  const stepY = (cardWidth * CARD_HEIGHT_RATIO + CARD_GAP_PX) * seat.scale;
  const column = slotIndex % BOARD_COLUMNS;
  const row = Math.floor(slotIndex / BOARD_COLUMNS);
  return { x: Math.round((column - 1.5) * stepX), y: Math.round((row - 1) * stepY) };
}

// How far under a slot the head of the player who leaps to it lands.
export function leapLanding(seat: SeatPlacement): number {
  return Math.round((seat.isFeatured ? MY_LEAP_LANDING_PX : LEAP_LANDING_PX) * seat.scale);
}

// The jump of a player who has just put a card on a slot: from the head to that slot.
export function describeLeap(placed: PlacedSlot | null, layout: TableLayout): Leap | null {
  const seat = layout.seats.find(candidate => candidate.playerId === placed?.playerId);
  if (!placed || !seat) return null;
  const slot = slotOffset(seat, placed.slotIndex);
  const seatX = seat.table.x - seat.head.x;
  return {
    playerId: placed.playerId,
    seatX,
    slotX: slot.x,
    y: seat.table.y + slot.y - seat.head.y + leapLanding(seat),
  };
}
