import type { SkyjoSnapshot } from "@ft/contracts";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { findWinners } from "../lib/findWinners";

type WinnerPanelProps = {
  match: SkyjoSnapshot;
  onBack: () => void;
};

// Shown in the middle of the table when a player reaches the final score.
export function WinnerPanel({ match, onBack }: WinnerPanelProps) {
  const { t } = useTranslation();

  const winners = findWinners(match.public.seats);
  const title = winners.length > 1 ? t("winners") : t("winner");

  return (
    <div className="flex flex-col items-center gap-2">
      <OutlinedText size="md">{title}</OutlinedText>
      {winners.map(seat => (
        <OutlinedText key={seat.playerId} size="xl" as="h2">
          {t("winnerLine", { name: seat.username, total: seat.totalScore })}
        </OutlinedText>
      ))}
      <WoodButton variant="alt" onClick={onBack}>{t("backToField")}</WoodButton>
    </div>
  );
}
