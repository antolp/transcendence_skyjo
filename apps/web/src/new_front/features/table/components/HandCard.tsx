import type { SkyjoSnapshot } from "@ft/contracts";
import { Card } from "../../../shared/components/Card";
import { Pin } from "../../../shared/components/Pin";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { cssVars } from "../../../shared/lib/cssVars";
import { useHand } from "../hooks/useHand";
import type { TableLayout } from "../table.types";

type HandCardProps = {
  match: SkyjoSnapshot;
  layout: TableLayout;
};

// The card a player holds, shown beside their head, tilted and floating. It arrives from
// the pile it was taken from. Another player's deck card stays face down.
export function HandCard({ match, layout }: HandCardProps) {
  const { t } = useTranslation();
  const { hand } = useHand(match, layout);

  if (!hand) return null;

  const { point, from, face } = hand;
  const value = face.kind === "revealed" ? face.value : "";
  const label = hand.isMine ? t("heldCard", { value }) : t("heldCardOf", { name: hand.username });
  const vars = { scale: hand.scale, "hand-side": hand.side };
  const fromVars = from ? { "from-x": `${from.x}px`, "from-y": `${from.y}px` } : {};

  return (
    <Pin x={point.x} y={point.y} layer="hud">
      {/* A new key for each card taken: it plays its arrival once. */}
      <div
        key={hand.arrivalKey}
        className={from ? "nf-hand nf-arrive" : "nf-hand"}
        style={cssVars({ ...vars, ...fromVars })}
      >
        <div className="nf-float">
          <Card
            face={face}
            size={hand.isMine ? "held" : "hand"}
            label={label}
            flipsIn={hand.flipsIn}
          />
        </div>
      </div>
    </Pin>
  );
}
