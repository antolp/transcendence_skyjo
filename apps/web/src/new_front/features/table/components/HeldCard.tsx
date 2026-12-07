import { Card } from "../../../shared/components/Card";
import type { CardFace } from "../../../shared/shared.types";

type HeldCardProps = {
  face: CardFace;
  label: string;
  source: "deck" | "discard";
};

// The card the viewer is holding: bigger, floating, and arriving from the pile it was
// taken from. A deck card turns over on the way. With nothing in hand, an empty slot.
export function HeldCard({ face, label, source }: HeldCardProps) {
  if (face.kind !== "revealed") return <Card face={face} size="pile" label={label} />;

  return (
    <div className={`nf-take nf-take--${source}`}>
      <div className="nf-float">
        <Card face={face} size="held" label={label} flipsIn={source === "deck"} />
      </div>
    </div>
  );
}
