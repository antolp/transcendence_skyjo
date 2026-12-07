import { useState } from "react";
import { deckCountsSchema, deckSize, type CardValue, type DeckCounts } from "@ft/contracts";
import { clampCount, isSameDeck } from "../lib/deck";

type DeckDraft = {
  counts: DeckCounts;
  // The settings revision the edits started from: the server refuses them if it moved on.
  revision: number;
  total: number;
  isDirty: boolean;
  isValid: boolean;
  isStale: boolean;
  setCount: (value: CardValue, count: number) => void;
  replace: (counts: DeckCounts) => void;
  discard: () => void;
};

// The deck being edited. It follows the saved deck until the first edit.
export function useDeckDraft(saved: DeckCounts, savedRevision: number): DeckDraft {
  const [edits, setEdits] = useState<{ counts: DeckCounts; revision: number } | null>(null);

  const counts = edits?.counts ?? saved;
  const revision = edits?.revision ?? savedRevision;

  function replace(next: DeckCounts) {
    setEdits({ counts: next, revision });
  }

  return {
    counts,
    revision,
    total: deckSize(counts),
    isDirty: !isSameDeck(counts, saved),
    isValid: deckCountsSchema.safeParse(counts).success,
    isStale: revision !== savedRevision,
    setCount: (value, count) => replace({ ...counts, [value]: clampCount(count) }),
    replace,
    discard: () => setEdits(null),
  };
}
