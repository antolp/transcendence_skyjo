import { useState } from "react";
import type { SkyjoPublicCard } from "@ft/contracts";

type Placement = {
  placementCount: number;
};

// Counts how many times a new card was put on this slot. `isPlacing` says that a change
// seen now comes from a card being placed, not from a card being turned over.
export function usePlacement(card: SkyjoPublicCard, isPlacing: boolean): Placement {
  const signature = `${card.kind}:${card.value ?? ""}`;
  const [seenSignature, setSeenSignature] = useState(signature);
  const [placementCount, setPlacementCount] = useState(0);

  // Comparing with the previous render is how React detects a change without an effect.
  if (signature !== seenSignature) {
    setSeenSignature(signature);
    if (isPlacing && card.kind === "revealed") setPlacementCount(placementCount + 1);
  }

  return { placementCount };
}
