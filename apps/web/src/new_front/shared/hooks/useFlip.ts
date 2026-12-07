import { useState } from "react";
import type { CardFace } from "../shared.types";

type Flip = {
  isFlipping: boolean;
  endFlip: () => void;
};

// Says when a card must play its flip: when it goes from face down to face up,
// or as soon as it appears if `flipsIn` is set (a card just drawn from the deck).
export function useFlip(face: CardFace, flipsIn: boolean): Flip {
  const [previousKind, setPreviousKind] = useState(face.kind);
  const [isFlipping, setIsFlipping] = useState(flipsIn);

  // Comparing with the previous render is how React detects a change without an effect.
  if (face.kind !== previousKind) {
    setPreviousKind(face.kind);
    setIsFlipping(previousKind === "hidden" && face.kind === "revealed");
  }

  function endFlip() {
    setIsFlipping(false);
  }

  return { isFlipping, endFlip };
}
