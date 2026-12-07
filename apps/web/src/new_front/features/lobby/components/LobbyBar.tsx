import { OutlinedText } from "../../../shared/components/OutlinedText";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useRoomContext } from "../../room";
import { startBlocker } from "../lib/startBlocker";
import { InvitationCode } from "./InvitationCode";
import { LeaveButton } from "./LeaveButton";
import { LobbyNotices } from "./LobbyNotices";
import "../lobby.css";

// Bottom bar of the lobby: who is here, the invitation code, leave and start.
export function LobbyBar() {
  const { t } = useTranslation();
  const room = useRoomContext();

  const { snapshot, code } = room;
  if (!snapshot || !code) return null;

  const { players, you, settings, termination } = snapshot;
  const isHost = you.isAdmin;
  const hostName = players.find(player => player.isAdmin)?.username ?? "";
  const online = players.filter(player => player.connected).length;
  const blocker = isHost ? startBlocker(snapshot) : null;
  const canStart = blocker === null && room.connection === "joined" && !room.isBusy;
  const seats = { count: players.length, capacity: settings.capacity, online };

  return (
    <div className="nf-lobby-bar">
      <div className="nf-lobby-bar__info">
        <OutlinedText size="lg" as="h2">{t("seatsLabel", seats)}</OutlinedText>
        <OutlinedText size="sm" as="p">
          {isHost ? t("lobbyHostHint") : t("lobbyGuestHint", { name: hostName })}
        </OutlinedText>
        <LobbyNotices termination={termination} errorCode={room.errorCode} startBlocker={blocker} />
      </div>
      <InvitationCode code={code} />
      <LeaveButton />
      {isHost && (
        <WoodButton size="lg" isDisabled={!canStart} onClick={room.start}>
          {t("startMatch")}
        </WoodButton>
      )}
    </div>
  );
}
