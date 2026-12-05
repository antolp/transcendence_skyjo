import { DECK_OFFSET_X_PX } from "../table.constants";
import { handPoint } from "./handPoint";
import { leapLanding } from "./leap";
import type { BoardVars, SeatPlacement, TableLayout } from "../table.types";

type BoardContext = {
  layout: TableLayout;
  seatIndex: number;
};

// CSS variables for the card animations of one board: where the deck and the hand of its
// player are, seen from the middle of the board, the seat's rank in the deal, and where the
// card stands, seen from its slot, once its player has leapt there (still in hand).
export function boardVars(seat: SeatPlacement, context: BoardContext): BoardVars {
  const { layout, seatIndex } = context;
  const deckX = DECK_OFFSET_X_PX * layout.featuredScale;
  const centerY = Math.round(layout.centerY - seat.table.y);
  const hand = handPoint(seat);
  return {
    "deal-x": `${Math.round(deckX - seat.table.x)}px`,
    "deal-y": `${centerY}px`,
    "held-x": `${hand.x - seat.table.x}px`,
    "held-y": `${hand.y - seat.table.y}px`,
    "carry-x": `${hand.x - seat.head.x}px`,
    "carry-y": `${hand.y - seat.head.y + leapLanding(seat)}px`,
    "deal-seat": seatIndex,
    "deal-seats": layout.seats.length,
  };
}
