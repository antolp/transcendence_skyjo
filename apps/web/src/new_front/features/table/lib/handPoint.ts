import { HAND_DROP_PX, HAND_REACH_PX, MY_HAND_REACH_PX } from "../table.constants";
import type { Point, SeatPlacement } from "../table.types";

// The side of the head a held card stands on. The viewer holds theirs on the right; the
// others hold theirs towards the middle of the stage, so it never leaves the screen.
export function handSide(seat: SeatPlacement): -1 | 1 {
  if (seat.isFeatured) return 1;
  return seat.head.x > 0 ? -1 : 1;
}

// Middle of the card a player holds, in pixels from the stage anchor.
export function handPoint(seat: SeatPlacement): Point {
  const reach = (seat.isFeatured ? MY_HAND_REACH_PX : HAND_REACH_PX) * seat.scale;
  return {
    x: Math.round(seat.head.x + handSide(seat) * reach),
    y: Math.round(seat.head.y + HAND_DROP_PX * seat.scale),
  };
}
