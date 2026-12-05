import { useState } from "react";
import type { SkyjoPhase, SkyjoSnapshot } from "@ft/contracts";

type PreviousMatch = {
  previousMatch: SkyjoSnapshot | null;
};

function signatureOf(match: SkyjoSnapshot | null): string {
  const phase: SkyjoPhase | undefined = match?.public.phase;
  if (!phase) return "none";
  return phase.kind === "turn" ? `turn:${phase.playerId}:${phase.step}` : phase.kind;
}

// The match as it was just before its phase last changed: what the animations compare
// with to know where a card comes from.
export function usePreviousMatch(match: SkyjoSnapshot | null): PreviousMatch {
  const [currentMatch, setCurrentMatch] = useState(match);
  const [previousMatch, setPreviousMatch] = useState<SkyjoSnapshot | null>(null);

  // Comparing with the previous render is how React detects a change without an effect.
  if (signatureOf(match) !== signatureOf(currentMatch)) {
    setPreviousMatch(currentMatch);
    setCurrentMatch(match);
  }

  return { previousMatch };
}
