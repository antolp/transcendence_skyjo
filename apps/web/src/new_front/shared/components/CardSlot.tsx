import type { SkyjoPublicCard } from "@ft/contracts";
import { usePlacement } from "../hooks/usePlacement";
import { Card } from "./Card";
import type { CardSize } from "../shared.types";

type CardSlotProps = {
  card: SkyjoPublicCard;
  size: CardSize;
  label: string;
  isPlacing: boolean;
  onClick: (() => void) | undefined;
};

// One place of a board. It stays put while its card changes, so that the card can
// animate: turned over on the spot (Card does it) or arriving from the hand.
export function CardSlot({ card, size, label, isPlacing, onClick }: CardSlotProps) {
  const { placementCount } = usePlacement(card, isPlacing);
  const arrivalClass = placementCount > 0 ? "nf-card-grid__arrival" : undefined;

  return (
    <div className="nf-card-grid__slot">
      {/* A new key for each placed card: it arrives as a new card and does not flip. */}
      <div key={placementCount} className={arrivalClass}>
        <Card face={card} size={size} label={label} onClick={onClick} />
      </div>
    </div>
  );
}
