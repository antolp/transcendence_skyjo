import { SquareButton } from "../../../shared/components/SquareButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useRoomContext } from "../../room";

type KickMenuProps = {
  playerId: string;
  playerName: string;
  onClose: () => void;
};

// Opens under a character when the host taps it.
export function KickMenu({ playerId, playerName, onClose }: KickMenuProps) {
  const { t } = useTranslation();
  const room = useRoomContext();

  function handleKick() {
    room.kick(playerId);
    onClose();
  }

  return (
    <span className="flex gap-1">
      <SquareButton
        icon="close"
        label={t("kick", { name: playerName })}
        isDisabled={room.isBusy}
        onClick={handleKick}
      />
      <SquareButton icon="back" label={t("cancel")} variant="alt" onClick={onClose} />
    </span>
  );
}
