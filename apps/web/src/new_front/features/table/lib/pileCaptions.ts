import type { TranslationKey } from "../../../shared/i18n/translations";
import type { TurnView } from "../table.types";

type PileCaptions = {
  deck: TranslationKey;
  discard: TranslationKey;
};

// The word under a pile says what a tap does right now, or just names the pile.
export function pileCaptions(turn: TurnView): PileCaptions {
  const deck = turn.canDrawDeck ? "actionDraw" : "deck";
  if (turn.canDiscardHeld) return { deck, discard: "actionDiscard" };
  return { deck, discard: turn.canDrawDiscard ? "actionTake" : "discard" };
}
