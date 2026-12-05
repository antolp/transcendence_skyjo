import type { SkyjoSnapshot } from "@ft/contracts";
import {
  DEAL_SOUND_COUNT,
  DEAL_SOUND_START_S,
  DEAL_SOUND_STEP_S,
  SMASH_SOUND_DELAY_S,
} from "../audio.constants";
import { playEffect } from "./audioManager";

// Whether the last move put the held card on a board (rather than throwing it away).
function wasCardPlaced(previous: SkyjoSnapshot, match: SkyjoSnapshot): boolean {
  const before = previous.public.phase;
  const now = match.public.phase;
  const wasHolding = before.kind === "turn" && before.step === "resolve-draw";
  return wasHolding && !(now.kind === "turn" && now.step === "reveal");
}

// The card sounds of one change of the match: a flurry when the cards are dealt, one sound
// for any other move (draw, take, discard, turn over), late enough to land with the smash
// when a card is put on a board.
export function playCardSounds(previous: SkyjoSnapshot | null, match: SkyjoSnapshot) {
  const isDeal = match.public.phase.kind === "setup" && previous?.public.phase.kind !== "setup";
  if (isDeal) {
    for (let index = 0; index < DEAL_SOUND_COUNT; index += 1) {
      playEffect("card", DEAL_SOUND_START_S + index * DEAL_SOUND_STEP_S);
    }
    return;
  }
  if (!previous) return;
  playEffect("card", wasCardPlaced(previous, match) ? SMASH_SOUND_DELAY_S : 0);
}
