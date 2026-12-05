import { useState } from "react";
import type { SkyjoSnapshot } from "@ft/contracts";
import { describeLeap } from "../lib/leap";
import { findPlacedSlot } from "../lib/placedSlot";
import type { Leap, TableLayout } from "../table.types";
import { usePreviousMatch } from "./usePreviousMatch";

type LeapState = {
  leap: Leap | null;
  // Changes with each placed card, so that the jump starts again.
  leapKey: string;
};

const STILL: LeapState = { leap: null, leapKey: "still" };

// The jump to play: the player who has just put a card on a board leaps to its slot.
// The last jump is kept while the game goes on, so that the next move does not cut it short.
export function useLeap(match: SkyjoSnapshot | null, layout: TableLayout): LeapState {
  const history = usePreviousMatch(match);
  const [lastLeap, setLastLeap] = useState(STILL);

  const placed = match ? findPlacedSlot(match, history) : null;
  const leapKey = `leap-${history.previousMatch?.revision ?? "none"}`;
  const isOver = !match || match.public.phase.kind === "setup";

  // Comparing with the previous render is how React detects a change without an effect.
  if (isOver && lastLeap !== STILL) setLastLeap(STILL);
  if (!isOver && placed && leapKey !== lastLeap.leapKey) {
    setLastLeap({ leap: describeLeap(placed, layout), leapKey });
  }

  return lastLeap;
}
