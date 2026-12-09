import { useState } from "react";
import { deckCountsSchema, deckSize, type CardValue, type DeckCounts, type LobbySettings } from "@ft/contracts";
import { clampCount, isSameDeck } from "../lib/deck";

type DeckDraft = {
  counts: DeckCounts;
  deckPeek: boolean;
  setDeckPeek: (enabled: boolean) => void;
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
export function useDeckDraft(settings: LobbySettings, savedRevision: number): DeckDraft {
  const [edits, setEdits] = useState<{ counts: DeckCounts; deckPeek: boolean; revision: number } | null>(null);

  const counts = edits?.counts ?? settings.deckCounts;
  const deckPeek = edits?.deckPeek ?? settings.deckPeek;
  const revision = edits?.revision ?? savedRevision;

  function replace(next: DeckCounts, peek = deckPeek) {
    setEdits({ counts: next, deckPeek: peek, revision });
  }

  return {
    counts,
    deckPeek,
    setDeckPeek: enabled => replace(counts, enabled),
    revision,
    total: deckSize(counts),
    isDirty: deckPeek !== settings.deckPeek || !isSameDeck(counts, settings.deckCounts),
    isValid: deckCountsSchema.safeParse(counts).success,
    isStale: revision !== savedRevision,
    setCount: (value, count) => replace({ ...counts, [value]: clampCount(count) }),
    replace,
    discard: () => setEdits(null),
  };
}
