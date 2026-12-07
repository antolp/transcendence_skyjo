import type { SkyjoSnapshot } from "@ft/contracts";
import { Card } from "../../../shared/components/Card";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { cardLabel } from "../../../shared/lib/cardLabel";
import type { CardFace } from "../../../shared/shared.types";
import { useDiscardArrival } from "../hooks/useDiscardArrival";
import { useTurn } from "../hooks/useTurn";
import { actionTextClass } from "../lib/actionText";
import { pileCaptions } from "../lib/pileCaptions";
import { HeldCard } from "./HeldCard";
import { PileSlot } from "./PileSlot";

type CenterPilesProps = {
  match: SkyjoSnapshot;
};

function faceOf(value: number | null | undefined): CardFace {
  return typeof value === "number" ? { kind: "revealed", value } : { kind: "empty" };
}

// Deck, discard and the card the viewer is holding.
export function CenterPiles({ match }: CenterPilesProps) {
  const { t } = useTranslation();
  const { turn, sendCommand } = useTurn(match);
  const arrival = useDiscardArrival(match);

  const discardFace = faceOf(match.public.discardTop);
  const heldFace = faceOf(match.you?.drawnCard?.value);
  const isHolding = heldFace.kind === "revealed";
  const heldLabel = isHolding ? cardLabel(heldFace, t) : t("noCardInHand");
  const heldSource = match.you?.drawnCard?.source ?? "deck";
  const captions = pileCaptions(turn);
  const canUseDiscard = turn.canDrawDiscard || turn.canDiscardHeld;

  function handleDiscardClick() {
    if (turn.canDiscardHeld) sendCommand({ type: "discard" });
    else sendCommand({ type: "draw", source: "discard" });
  }

  const drawDeck = turn.canDrawDeck
    ? () => sendCommand({ type: "draw", source: "deck" })
    : undefined;
  const useDiscard = canUseDiscard ? handleDiscardClick : undefined;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* The key makes the instruction pop in again each time it changes. */}
      <div key={turn.banner.key} className={actionTextClass(turn, "nf-pop-in")}>
        <OutlinedText size={turn.isMyMove ? "xl" : "lg"} as="p">
          {t(turn.banner.key, turn.banner.values)}
        </OutlinedText>
      </div>
      <div className="flex items-end gap-5">
        <PileSlot caption={t(captions.deck)}>
          <Card face={{ kind: "back" }} size="pile" label={t("drawDeck")} onClick={drawDeck} />
        </PileSlot>
        <PileSlot caption={t(captions.discard)}>
          <div key={arrival.arrivalKey} className={arrival.className} style={arrival.style}>
            <Card
              face={discardFace}
              size="pile"
              label={cardLabel(discardFace, t)}
              onClick={useDiscard}
            />
          </div>
        </PileSlot>
        <PileSlot caption={t("inHand")}>
          <HeldCard face={heldFace} label={heldLabel} source={heldSource} />
        </PileSlot>
      </div>
    </div>
  );
}
