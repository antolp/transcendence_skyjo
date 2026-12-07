import { useState } from "react";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { SquareButton } from "../../../shared/components/SquareButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useRoomContext } from "../../room";
import "../lobby.css";

// Leaves the lobby. For the host this closes it for everyone, so it asks first, in the
// page itself: a native confirm box is not shown by every browser. The question opens in
// a bubble under the button, so nothing around it moves.
export function LeaveButton() {
  const { t } = useTranslation();
  const room = useRoomContext();
  const [isConfirming, setIsConfirming] = useState(false);

  const isHost = room.snapshot?.you.isAdmin ?? false;

  function handleLeave() {
    if (isHost) setIsConfirming(current => !current);
    else room.leave();
  }

  function handleConfirm() {
    setIsConfirming(false);
    room.leave();
  }

  return (
    <span className="nf-leave">
      <SquareButton
        icon="leave"
        label={isHost ? t("closeLobby") : t("leaveLobby")}
        variant="alt"
        isDisabled={room.isBusy}
        onClick={handleLeave}
      />
      {isConfirming && (
        <span className="nf-leave__confirm" role="group" aria-label={t("closeLobby")}>
          <OutlinedText size="sm">{t("confirmCloseLobby")}</OutlinedText>
          <SquareButton
            icon="leave"
            label={t("closeLobby")}
            isDisabled={room.isBusy}
            onClick={handleConfirm}
          />
          <SquareButton
            icon="back"
            label={t("cancel")}
            variant="alt"
            onClick={() => setIsConfirming(false)}
          />
        </span>
      )}
    </span>
  );
}
