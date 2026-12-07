import type { SkyjoSnapshot } from "@ft/contracts";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { formatSigned } from "../../../shared/lib/formatSigned";
import { useTurn } from "../../table";

type RoundEndPanelProps = {
  match: SkyjoSnapshot;
};

// Shown in the middle of the table once every card of the round is revealed.
export function RoundEndPanel({ match }: RoundEndPanelProps) {
  const { t } = useTranslation();
  const { isSeated, isLocked, sendCommand } = useTurn(match);

  const { seats, history, roundNumber } = match.public;
  const scores = history.at(-1)?.scores ?? [];
  const lines = scores.map(score => ({
    playerId: score.playerId,
    name: seats.find(seat => seat.playerId === score.playerId)?.username ?? "",
    points: formatSigned(score.awarded),
  }));

  function handleNextRound() {
    sendCommand({ type: "next-round" });
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <OutlinedText size="xl" as="h2">{t("roundComplete", { round: roundNumber })}</OutlinedText>
      <ul className="m-0 flex list-none flex-wrap justify-center gap-x-4 gap-y-1 p-0">
        {lines.map(line => (
          <li key={line.playerId}>
            <OutlinedText size="md">{t("roundScore", line)}</OutlinedText>
          </li>
        ))}
      </ul>
      <WoodButton isDisabled={!isSeated || isLocked} onClick={handleNextRound}>
        {t("nextRound")}
      </WoodButton>
    </div>
  );
}
