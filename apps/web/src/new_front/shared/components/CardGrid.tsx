import type { SkyjoPublicCard } from "@ft/contracts";
import { useTranslation } from "../hooks/useTranslation";
import { cardLabel } from "../lib/cardLabel";
import type { CardArrival, CardSize } from "../shared.types";
import { CardSlot } from "./CardSlot";
import "../styles/cards.css";

type CardGridProps = {
  cards: readonly SkyjoPublicCard[];
  size: CardSize;
  label: string;
  arrival?: CardArrival;
  isSlotPlayable?: (slotIndex: number) => boolean;
  onSlotClick?: (slotIndex: number) => void;
};

// A 4 x 3 player board. A slot is a button only while it can be played.
// `arrival` says how cards appear now: all dealt from the deck, or one placed from where
// it was held. The parent gives both starting points as CSS variables (--deal-*, --held-*).
export function CardGrid({
  cards,
  size,
  label,
  arrival = null,
  isSlotPlayable,
  onSlotClick,
}: CardGridProps) {
  const { t } = useTranslation();

  // The slot index is the card's identity for the server, so it is a stable key.
  const slots = cards.map((card, slotIndex) => ({ card, slotIndex }));
  const dealClass = arrival?.kind === "deal" ? " nf-card-grid--deal" : "";
  const placedSlot = arrival?.kind === "place" ? arrival.slotIndex : null;
  const className = `nf-card-grid nf-card-grid--${size}${dealClass}`;

  function clickHandler(slotIndex: number): (() => void) | undefined {
    if (!onSlotClick || !isSlotPlayable?.(slotIndex)) return undefined;
    return () => onSlotClick(slotIndex);
  }

  return (
    <div className={className} role="group" aria-label={label}>
      {slots.map(({ card, slotIndex }) => (
        <CardSlot
          key={slotIndex}
          card={card}
          size={size}
          label={cardLabel(card, t)}
          isPlacing={slotIndex === placedSlot}
          onClick={clickHandler(slotIndex)}
        />
      ))}
    </div>
  );
}
