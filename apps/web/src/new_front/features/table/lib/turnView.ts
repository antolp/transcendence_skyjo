import type { SkyjoPhase, SkyjoPublicCard, SkyjoPublicSeat, SkyjoSnapshot } from "@ft/contracts";
import { BOARD_SIZE, SETUP_REVEAL_COUNT } from "../table.constants";
import type { Message, TurnView } from "../table.types";

type TurnStep = Extract<SkyjoPhase, { kind: "turn" }>["step"];

const IDLE: Omit<TurnView, "banner" | "hint"> = {
  slotAction: null,
  canDrawDeck: false,
  canDrawDiscard: false,
  canDiscardHeld: false,
  isMyMove: false,
};

function hiddenCount(seat: SkyjoPublicSeat): number {
  return seat.board.filter(card => card.kind === "hidden").length;
}

function setupView(me: SkyjoPublicSeat): TurnView {
  const remaining = hiddenCount(me) - (BOARD_SIZE - SETUP_REVEAL_COUNT);
  if (remaining <= 0) {
    return { ...IDLE, banner: { key: "bannerSetupWaiting" }, hint: { key: "hintWait" } };
  }
  const banner: Message = { key: remaining > 1 ? "bannerRevealTwo" : "bannerRevealOne" };
  return { ...IDLE, isMyMove: true, slotAction: "reveal", banner, hint: { key: "hintSetup" } };
}

function drawView(snapshot: SkyjoSnapshot): TurnView {
  const canDrawDiscard = snapshot.public.discardTop !== null;
  const banner: Message = { key: "bannerDraw" };
  const hint: Message = { key: "hintDraw" };
  return { ...IDLE, isMyMove: true, canDrawDeck: true, canDrawDiscard, banner, hint };
}

function resolveView(snapshot: SkyjoSnapshot, me: SkyjoPublicSeat): TurnView {
  const drawn = snapshot.you?.drawnCard;
  // A card taken from the discard must be placed; only a deck card can be thrown away.
  const canDiscardHeld = drawn?.source === "deck" && hiddenCount(me) > 0;
  const key = canDiscardHeld ? "bannerResolveDeck" : "bannerResolveDiscard";
  const banner: Message = { key, values: { value: drawn?.value ?? "" } };
  const hint: Message = { key: "hintSwap" };
  return { ...IDLE, isMyMove: true, slotAction: "swap", canDiscardHeld, banner, hint };
}

function myTurnView(snapshot: SkyjoSnapshot, me: SkyjoPublicSeat, step: TurnStep): TurnView {
  switch (step) {
    case "draw":
      return drawView(snapshot);
    case "resolve-draw":
      return resolveView(snapshot, me);
    case "reveal": {
      const banner: Message = { key: "bannerReveal" };
      const hint: Message = { key: "hintReveal" };
      return { ...IDLE, isMyMove: true, slotAction: "reveal", banner, hint };
    }
  }
}

// While a request is pending or the connection is down, nothing can be played.
// The texts and whose move it is stay the same, so nothing flickers.
export function lockTurn(turn: TurnView): TurnView {
  return { ...IDLE, banner: turn.banner, hint: turn.hint, isMyMove: turn.isMyMove };
}

export function isSlotPlayable(card: SkyjoPublicCard | undefined, turn: TurnView): boolean {
  if (!card) return false;
  if (turn.slotAction === "reveal") return card.kind === "hidden";
  if (turn.slotAction === "swap") return card.kind !== "removed";
  return false;
}

// Reads the snapshot and says what the viewer can do. The server still checks every move.
export function describeTurn(snapshot: SkyjoSnapshot): TurnView {
  const { phase, seats } = snapshot.public;
  const me = seats.find(seat => seat.playerId === snapshot.you?.playerId);
  if (!me) return { ...IDLE, banner: { key: "bannerSpectating" }, hint: { key: "hintWait" } };
  switch (phase.kind) {
    case "setup":
      return setupView(me);
    case "turn": {
      if (phase.playerId === me.playerId) return myTurnView(snapshot, me, phase.step);
      const name = seats.find(seat => seat.playerId === phase.playerId)?.username ?? "";
      const banner: Message = { key: "bannerOtherTurn", values: { name } };
      return { ...IDLE, banner, hint: { key: "hintWait" } };
    }
    case "round-end":
      return { ...IDLE, banner: { key: "hintRoundEnd" }, hint: { key: "hintRoundEnd" } };
    case "match-end":
      return { ...IDLE, banner: { key: "hintMatchEnd" }, hint: { key: "hintMatchEnd" } };
  }
}
