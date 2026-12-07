import type { SkyjoPublicCard, SkyjoSnapshot } from "@ft/contracts";
import type { CardArrival } from "../../../shared/shared.types";
import type { MatchHistory, PlacedSlot } from "../table.types";

function boardOf(match: SkyjoSnapshot, playerId: string): readonly SkyjoPublicCard[] {
  return match.public.seats.find(seat => seat.playerId === playerId)?.board ?? [];
}

// Slots of a board that now show a card they did not show before.
function newCardSlots(oldBoard: readonly SkyjoPublicCard[], newBoard: readonly SkyjoPublicCard[]) {
  return newBoard.flatMap((card, index) => {
    const old = oldBoard[index];
    const hasChanged = old?.kind !== card.kind || old.value !== card.value;
    return hasChanged && card.kind === "revealed" ? [{ index, card, old }] : [];
  });
}

// Finds the slot where the player who was holding a card has just put it, if any.
// The end of a round turns other cards over at the same time: the placed one is the card
// with the value the viewer held, or a slot that was already face up.
export function findPlacedSlot(match: SkyjoSnapshot, history: MatchHistory): PlacedSlot | null {
  const { previousMatch } = history;
  const before = previousMatch?.public.phase;
  if (!previousMatch || before?.kind !== "turn" || before.step !== "resolve-draw") return null;
  const now = match.public.phase;
  // The held card was thrown away: the player now turns a card over instead.
  if (now.kind === "turn" && now.step === "reveal") return null;

  const { playerId } = before;
  const slots = newCardSlots(boardOf(previousMatch, playerId), boardOf(match, playerId));
  const heldValue = previousMatch.you?.drawnCard?.value;
  const matching = slots.filter(slot => slot.card.value === heldValue);
  const candidates = matching.length > 0 ? matching : slots;
  const placed = candidates.find(slot => slot.old?.kind === "revealed") ?? candidates[0];
  return placed ? { playerId, slotIndex: placed.index } : null;
}

// How the cards of one player's board arrive now: dealt during setup, or one just placed.
export function boardArrival(
  match: SkyjoSnapshot,
  placed: PlacedSlot | null,
  playerId: string,
): CardArrival {
  if (match.public.phase.kind === "setup") return { kind: "deal" };
  return placed?.playerId === playerId ? { kind: "place", slotIndex: placed.slotIndex } : null;
}
