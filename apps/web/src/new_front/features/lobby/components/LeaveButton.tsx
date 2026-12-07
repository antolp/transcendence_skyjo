import { SquareButton } from "../../../shared/components/SquareButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useRoomContext } from "../../room";

// Leaves the lobby. For the host this closes it for everyone, so it asks first.
export function LeaveButton() {
  const { t } = useTranslation();
  const room = useRoomContext();

  const isHost = room.snapshot?.you.isAdmin ?? false;

  function handleLeave() {
    if (isHost && !window.confirm(t("confirmCloseLobby"))) return;
    room.leave();
  }

  return (
    <SquareButton
      icon="leave"
      label={isHost ? t("closeLobby") : t("leaveLobby")}
      variant="alt"
      isDisabled={room.isBusy}
      onClick={handleLeave}
    />
  );
}
