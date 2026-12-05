import type { CSSProperties } from "react";
import type { SkyjoSnapshot } from "@ft/contracts";
import { cssVars } from "../../../shared/lib/cssVars";
import { discardOrigin } from "../lib/discardOrigin";
import { usePreviousMatch } from "./usePreviousMatch";
import { useTableLayout } from "./useTableLayout";

type DiscardArrival = {
  // Changes each time a card lands on the discard, so that the animation starts again.
  arrivalKey: string;
  className: string | undefined;
  style: CSSProperties | undefined;
};

const STILL: DiscardArrival = { arrivalKey: "still", className: undefined, style: undefined };

// How the top card of the discard arrives: from where it was held, from a board, or not at all.
export function useDiscardArrival(match: SkyjoSnapshot): DiscardArrival {
  const history = usePreviousMatch(match);
  const { previousMatch } = history;
  const { layout } = useTableLayout(match);
  const origin = discardOrigin(match, history, layout);

  if (!origin || !previousMatch) return STILL;

  return {
    arrivalKey: `from-${previousMatch.revision}`,
    className: "nf-arrive nf-jump",
    style: cssVars({ "from-x": `${origin.x}px`, "from-y": `${origin.y}px` }),
  };
}
