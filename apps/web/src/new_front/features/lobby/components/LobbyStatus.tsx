import type { LobbySnapshot } from "@ft/contracts";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { lobbyStatus } from "../lib/lobbyStatus";

type LobbyStatusProps = {
  snapshot: LobbySnapshot;
  onOptions: () => void;
};

// Top of the lobby: what everyone is waiting for, how many seats are taken, and the
// options of the lobby, which every player can read.
export function LobbyStatus({ snapshot, onOptions }: LobbyStatusProps) {
  const { t } = useTranslation();
  const seats = { count: snapshot.players.length, capacity: snapshot.settings.capacity };

  return (
    <div className="nf-lobby-status">
      <p className="nf-lobby-status__line" role="status">
        <OutlinedText size="xl">{t(lobbyStatus(snapshot))}</OutlinedText>
      </p>
      <p className="nf-lobby-status__line">
        <OutlinedText size="lg"><bdi>{t("seatsLabel", seats)}</bdi></OutlinedText>
      </p>
      <div className="nf-lobby-status__options">
        <WoodButton variant="alt" onClick={onOptions}>{t("options")}</WoodButton>
      </div>
    </div>
  );
}
