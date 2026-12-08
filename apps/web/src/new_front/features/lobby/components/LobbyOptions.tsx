import type { LobbySnapshot } from "@ft/contracts";
import { Popup } from "../../../shared/components/Popup";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { BotsSection } from "./BotsSection";
import { DeckEditor } from "./DeckEditor";

type LobbyOptionsProps = {
  snapshot: LobbySnapshot;
  onClose: () => void;
};

// The settings of the lobby, in a popup over the field: the lobby stays connected under it.
export function LobbyOptions({ snapshot, onClose }: LobbyOptionsProps) {
  const { t } = useTranslation();

  return (
    <Popup title={t("lobbyOptions")} onClose={onClose}>
      <DeckEditor snapshot={snapshot} onSaved={onClose} />
      {snapshot.you.isAdmin && <BotsSection snapshot={snapshot} />}
    </Popup>
  );
}
