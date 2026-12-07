import type { ChangeEvent } from "react";
import { MAX_DECK_SIZE, type CardValue } from "@ft/contracts";
import { Card } from "../../../shared/components/Card";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { SquareButton } from "../../../shared/components/SquareButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";

type DeckCountProps = {
  value: CardValue;
  count: number;
  isEditable: boolean;
  isDisabled: boolean;
  onChange: (count: number) => void;
};

// One card of the deck and how many copies of it are shuffled in.
export function DeckCount({ value, count, isEditable, isDisabled, onChange }: DeckCountProps) {
  const { t } = useTranslation();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.valueAsNumber);
  }

  return (
    <div className="nf-deck__cell">
      <Card face={{ kind: "revealed", value }} size="opponent" label={t("cardValue", { value })} />
      {isEditable ? (
        <>
          <SquareButton
            icon="minus"
            label={t("removeCard", { value })}
            variant="alt"
            isDisabled={isDisabled || count <= 0}
            onClick={() => onChange(count - 1)}
          />
          <input
            className="nf-deck__count"
            type="number"
            min={0}
            max={MAX_DECK_SIZE}
            step={1}
            value={count}
            aria-label={t("cardCount", { value })}
            disabled={isDisabled}
            onChange={handleChange}
          />
          <SquareButton
            icon="plus"
            label={t("addCard", { value })}
            variant="alt"
            isDisabled={isDisabled || count >= MAX_DECK_SIZE}
            onClick={() => onChange(count + 1)}
          />
        </>
      ) : (
        <OutlinedText size="md">{t("cardCopies", { count })}</OutlinedText>
      )}
    </div>
  );
}
