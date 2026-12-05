import type { SkyjoSnapshot } from "@ft/contracts";
import type { CardFace } from "../../../shared/shared.types";
import { DECK_OFFSET_X_PX, DISCARD_OFFSET_X_PX } from "../table.constants";
import type { HandView, MatchHistory, Point, TableLayout } from "../table.types";
import { handPoint, handSide } from "./handPoint";

type Draw = {
  source: "deck" | "discard";
  face: CardFace;
};

// What the holder drew. The viewer's own card is known. Another player's card is public
// only when it was taken from the discard: the deck then keeps its size.
function readDraw(match: SkyjoSnapshot, before: SkyjoSnapshot | null, isMine: boolean): Draw {
  const mine = match.you?.drawnCard;
  if (isMine && mine) return { source: mine.source, face: { kind: "revealed", value: mine.value } };
  const taken = before?.public.discardTop;
  const tookDiscard = before?.public.drawPileCount === match.public.drawPileCount;
  if (tookDiscard && typeof taken === "number") {
    return { source: "discard", face: { kind: "revealed", value: taken } };
  }
  return { source: "deck", face: { kind: "back" } };
}

// The card being held right now, if any, and where to draw it.
export function describeHand(
  match: SkyjoSnapshot,
  history: MatchHistory,
  layout: TableLayout,
): HandView | null {
  const phase = match.public.phase;
  if (phase.kind !== "turn" || phase.step !== "resolve-draw") return null;
  const seat = layout.seats.find(placed => placed.playerId === phase.playerId);
  const player = match.public.seats.find(candidate => candidate.playerId === phase.playerId);
  if (!seat || !player) return null;

  const isMine = phase.playerId === match.you?.playerId;
  // Known only if we saw the draw happen; after a page reload the card is simply there.
  const before = history.previousMatch?.public.phase.kind === "turn" ? history.previousMatch : null;
  const draw = readDraw(match, before, isMine);
  const point = handPoint(seat);
  const pileOffset = draw.source === "deck" ? DECK_OFFSET_X_PX : DISCARD_OFFSET_X_PX;
  const pileX = Math.round(pileOffset * layout.featuredScale);
  const from: Point = { x: pileX - point.x, y: layout.centerY - point.y };

  return {
    playerId: phase.playerId,
    isMine,
    username: player.username,
    face: draw.face,
    point,
    scale: seat.scale,
    side: handSide(seat),
    from: before ? from : null,
    flipsIn: before !== null && isMine && draw.source === "deck",
    arrivalKey: `${phase.playerId}-${match.public.roundNumber}-${before?.revision ?? "held"}`,
  };
}
