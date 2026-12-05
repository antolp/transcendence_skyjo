import type { SkyjoSnapshot } from "@ft/contracts";
import { describeHand } from "../lib/handView";
import type { HandView, TableLayout } from "../table.types";
import { usePreviousMatch } from "./usePreviousMatch";

type Hand = {
  hand: HandView | null;
};

// The card held right now by the viewer or by another player, with where it came from.
export function useHand(match: SkyjoSnapshot, layout: TableLayout): Hand {
  const history = usePreviousMatch(match);

  return { hand: describeHand(match, history, layout) };
}
