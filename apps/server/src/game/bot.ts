import {
  CARD_VALUES, SKYJO_BOARD_COLUMNS, SKYJO_BOARD_ROWS, deckSize,
  type DeckCounts, type SkyjoCommand, type SkyjoPublicCard, type SkyjoSnapshot,
} from "@ft/contracts";

const MIN_DISCARD_GAIN = 3;

function estimate(card: SkyjoPublicCard, deckAverage: number) {
  if (card.kind === "removed") return 0;
  return card.kind === "revealed" ? card.value : deckAverage;
}

// The bot sees the same board and held card as a human in this seat.
export function chooseBotCommand(snapshot: SkyjoSnapshot, deck: DeckCounts, random = Math.random): SkyjoCommand | null {
  const { you } = snapshot;
  const { phase, seats, discardTop, drawPileCount, finisherId } = snapshot.public;
  const seat = seats.find(player => player.playerId === you?.playerId);
  if (!you || !seat) return null;
  if (phase.kind !== "setup" && (phase.kind !== "turn" || phase.playerId !== you.playerId)) return null;

  const { board } = seat;
  const hidden = board.flatMap((card, index) => card.kind === "hidden" ? [index] : []);
  const pick = (slots: number[]) => slots[Math.floor(random() * slots.length)]!;
  if (phase.kind === "setup") {
    return board.length - hidden.length < 2 ? { type: "reveal", slotIndex: pick(hidden) } : null;
  }
  if (phase.step === "reveal") return { type: "reveal", slotIndex: pick(hidden) };
  if (phase.step === "draw") {
    if (discardTop === null) return { type: "draw", source: "deck" };
    if (drawPileCount === 0) return { type: "draw", source: "discard" };
    if (you.deckTop != null) {
      return { type: "draw", source: you.deckTop <= discardTop ? "deck" : "discard" };
    }
  }

  const value = phase.step === "draw" ? discardTop : you.drawnCard?.value;
  if (value == null) return null;
  const average = CARD_VALUES.reduce<number>((sum, v) => sum + v * deck[v], 0) / deckSize(deck);
  const boardScore = (cards: readonly SkyjoPublicCard[]) => cards.reduce((sum, card) => sum + estimate(card, average), 0);
  const ownScore = boardScore(board);
  const bestOpponent = Math.min(...seats.filter(other => other !== seat).map(other => boardScore(other.board)));

  // Closing with a positive score doubles it if another player ties or beats it.
  const couldFinish = finisherId === null && hidden.length === 1;
  const finishPenalty = (score: number) => couldFinish && score > 0 && score >= bestOpponent ? score : 0;
  const forcedDiscard = drawPileCount === 0 && you.drawnCard?.source === "discard";

  let bestGain = -Infinity;
  let bestSlots: number[] = [];
  for (const [index, card] of board.entries()) {
    if (card.kind === "removed") continue;
    const column = index % SKYJO_BOARD_COLUMNS;
    const partners = board.filter((_, i) => i !== index && i % SKYJO_BOARD_COLUMNS === column);
    const clearsColumn = partners.every(other => other.kind === "revealed" && other.value === value);
    let gain = estimate(card, average) - value;
    if (clearsColumn) gain += SKYJO_BOARD_ROWS * value;
    // With the stock empty, expose a card instead of passing the same discard back and forth.
    if (forcedDiscard && hidden.length && card.kind === "revealed" && gain <= 0) continue;
    if (card.kind === "hidden") gain -= finishPenalty(ownScore - gain);
    if (gain > bestGain) {
      bestGain = gain;
      bestSlots = [index];
    } else if (gain === bestGain) {
      bestSlots.push(index);
    }
  }

  if (phase.step === "draw") return { type: "draw", source: bestGain >= MIN_DISCARD_GAIN ? "discard" : "deck" };
  if (you.drawnCard?.source === "deck" && hidden.length && bestGain <= -finishPenalty(ownScore))
    return { type: "discard" };
  const hiddenTies = bestSlots.filter(index => board[index]!.kind === "hidden");
  return { type: "swap", slotIndex: pick(hiddenTies.length ? hiddenTies : bestSlots) };
}
