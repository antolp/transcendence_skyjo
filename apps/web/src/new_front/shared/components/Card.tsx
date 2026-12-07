import { useFlip } from "../hooks/useFlip";
import { cardClass } from "../lib/cardClass";
import type { CardFace, CardSize } from "../shared.types";
import "../styles/cards.css";

type CardProps = {
  face: CardFace;
  size: CardSize;
  label: string;
  flipsIn?: boolean;
  onClick?: (() => void) | undefined;
};

// A card with an onClick is a button, and draws attention; otherwise it is a labelled image.
// It flips by itself when its face is turned up.
export function Card({ face, size, label, flipsIn = false, onClick }: CardProps) {
  const { isFlipping, endFlip } = useFlip(face, flipsIn);

  const flipClass = isFlipping ? " nf-card--flip" : "";
  const className = `nf-card nf-card--${size} ${cardClass(face)}${flipClass}`;

  if (!onClick) {
    return <div className={className} role="img" aria-label={label} onAnimationEnd={endFlip} />;
  }

  return (
    <button
      type="button"
      className={`${className} nf-attention`}
      aria-label={label}
      onClick={onClick}
      onAnimationEnd={endFlip}
    />
  );
}
