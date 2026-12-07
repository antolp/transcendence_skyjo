import { SHOWS_ACTION_TEXT } from "../table.constants";
import type { TurnView } from "../table.types";

// Class of a sentence that tells the viewer what to do: hidden on screen,
// but kept for screen readers. Sentences about the other players are always shown.
export function actionTextClass(turn: TurnView, shownClass: string): string {
  return turn.isMyMove && !SHOWS_ACTION_TEXT ? "sr-only" : shownClass;
}
