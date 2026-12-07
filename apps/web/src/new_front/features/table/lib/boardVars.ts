import { DECK_OFFSET_X_PX } from "../table.constants";
import type { BoardVars, Point, SeatPlacement, TableLayout } from "../table.types";

type BoardContext = {
  layout: TableLayout;
  seatIndex: number;
  // Where the card last held stood, from the middle of the piles.
  held: Point;
};

// CSS variables for the card animations of one board: where the deck and the card last
// held are, seen from the middle of the board, and the seat's rank in the deal.
export function boardVars(seat: SeatPlacement, context: BoardContext): BoardVars {
  const { layout, seatIndex, held } = context;
  const deckX = DECK_OFFSET_X_PX * layout.featuredScale;
  const centerY = Math.round(layout.centerY - seat.table.y);
  return {
    "deal-x": `${Math.round(deckX - seat.table.x)}px`,
    "deal-y": `${centerY}px`,
    "held-x": `${Math.round(held.x - seat.table.x)}px`,
    "held-y": `${centerY + held.y}px`,
    "deal-seat": seatIndex,
    "deal-seats": layout.seats.length,
  };
}
