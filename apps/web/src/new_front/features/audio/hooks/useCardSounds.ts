import { useEffect, useRef } from "react";
import type { SkyjoSnapshot } from "@ft/contracts";
import { playCardSounds } from "../lib/cardSounds";

// Plays a card sound each time the match moves on: every move of every player is a card
// being drawn, taken, put down, thrown away or turned over.
export function useCardSounds(match: SkyjoSnapshot | null) {
  const previous = useRef<SkyjoSnapshot | null>(null);

  useEffect(() => {
    if (match && match.revision !== previous.current?.revision) {
      playCardSounds(previous.current, match);
    }
    previous.current = match;
  }, [match]);
}
