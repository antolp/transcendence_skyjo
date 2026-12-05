import { useEffect, useRef } from "react";
import type { SkyjoSnapshot } from "@ft/contracts";
import { playCardSounds } from "../lib/cardSounds";
import { playTurnSounds } from "../lib/turnSounds";

// Plays the sounds of the match each time it moves on: a card sound for every move of
// every player, and a signal when the viewer's turn starts.
export function useMatchSounds(match: SkyjoSnapshot | null) {
  const previous = useRef<SkyjoSnapshot | null>(null);

  useEffect(() => {
    if (match && match.revision !== previous.current?.revision) {
      playCardSounds(previous.current, match);
      playTurnSounds(previous.current, match);
    }
    previous.current = match;
  }, [match]);
}
