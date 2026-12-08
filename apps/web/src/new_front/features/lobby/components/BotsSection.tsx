import type { LobbySnapshot } from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { PopupSection } from "../../../shared/components/PopupSection";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useRoomContext } from "../../room";

export function BotsSection({ snapshot }: { snapshot: LobbySnapshot }) {
  const { t } = useTranslation();
  const room = useRoomContext();
  const { match, players, settings } = snapshot;
  const seats = { count: players.length, capacity: settings.capacity };
  const betweenMatches = !match || match.public.phase.kind === "match-end";
  const canAdd = betweenMatches && seats.count < seats.capacity && room.connection === "joined" && !room.isBusy;

  return (
    <PopupSection title={t("botsTitle")}>
      <WoodButton variant="alt" isDisabled={!canAdd} onClick={room.addBot}>{t("addBot")}</WoodButton>
      <Notice tone="info">{t("seatsLabel", seats)} · {t("botPractice")}</Notice>
    </PopupSection>
  );
}
