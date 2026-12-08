import type { SkyjoSnapshot } from "@ft/contracts";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { actionTextClass } from "../lib/actionText";
import type { TurnView } from "../table.types";

type ScoreHudProps = {
  match: SkyjoSnapshot;
  turn: TurnView;
};

// Corner texts of the table: my total with a hint, and everyone's score, lowest first.
export function ScoreHud({ match, turn }: ScoreHudProps) {
  const { t } = useTranslation();

  const viewerId = match.you?.playerId ?? null;
  const me = match.public.seats.find(seat => seat.playerId === viewerId);
  const ranking = [...match.public.seats].sort((a, b) => a.totalScore - b.totalScore);

  function nameOf(playerId: string, username: string): string {
    return playerId === viewerId ? t("youName", { name: username }) : username;
  }

  return (
    <>
      <div className="nf-hud nf-hud--start">
        {me && <OutlinedText size="md">{t("hudTotal", { total: me.currentTotal })}</OutlinedText>}
        <span className={actionTextClass(turn, "")}>
          <OutlinedText size="sm">{t(turn.hint.key, turn.hint.values)}</OutlinedText>
        </span>
      </div>
      <div className="nf-hud nf-hud--end">
        <OutlinedText size="md">{t("hudScores")}</OutlinedText>
        {ranking.map(seat => (
          <div key={seat.playerId} className="flex justify-between gap-3">
            <OutlinedText size="sm">{nameOf(seat.playerId, seat.username)}</OutlinedText>
            <OutlinedText size="sm">{seat.totalScore}</OutlinedText>
          </div>
        ))}
      </div>
    </>
  );
}
