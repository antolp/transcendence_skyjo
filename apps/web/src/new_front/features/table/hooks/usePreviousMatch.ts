import { useState } from "react";
import type { SkyjoPhase, SkyjoSnapshot } from "@ft/contracts";

type PreviousMatch = {
  previousMatch: SkyjoSnapshot | null;
  olderMatch: SkyjoSnapshot | null;
};

function signatureOf(phase: SkyjoPhase): string {
  return phase.kind === "turn" ? `turn:${phase.playerId}:${phase.step}` : phase.kind;
}

// The match as it was just before its phase last changed, and the time before that:
// what the animations compare with to know where a card comes from.
export function usePreviousMatch(match: SkyjoSnapshot): PreviousMatch {
  const [currentMatch, setCurrentMatch] = useState(match);
  const [previousMatch, setPreviousMatch] = useState<SkyjoSnapshot | null>(null);
  const [olderMatch, setOlderMatch] = useState<SkyjoSnapshot | null>(null);

  // Comparing with the previous render is how React detects a change without an effect.
  if (signatureOf(match.public.phase) !== signatureOf(currentMatch.public.phase)) {
    setOlderMatch(previousMatch);
    setPreviousMatch(currentMatch);
    setCurrentMatch(match);
  }

  return { previousMatch, olderMatch };
}
