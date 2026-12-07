import { useState } from "react";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useRoomContext } from "../../room";
import { startBlocker } from "../lib/startBlocker";
import { InvitationCode } from "./InvitationCode";
import { LobbyNotices } from "./LobbyNotices";
import { LobbyOptions } from "./LobbyOptions";
import { LobbyStatus } from "./LobbyStatus";
import "../lobby.css";

// The lobby controls: its status and options at the top, the invitation code at the
// bottom, and start in the bottom corner. The way out is in the site bar, as during a match.
export function LobbyBar() {
  const { t } = useTranslation();
  const room = useRoomContext();
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);

  const { snapshot, code } = room;
  if (!snapshot || !code) return null;

  const isHost = snapshot.you.isAdmin;
  const canStart =
    isHost && startBlocker(snapshot) === null && room.connection === "joined" && !room.isBusy;

  return (
    <>
      <LobbyStatus snapshot={snapshot} onOptions={() => setIsOptionsOpen(true)} />
      <div className="nf-lobby-bar">
        <LobbyNotices termination={snapshot.termination} errorCode={room.errorCode} />
        <div className="nf-lobby-bar__code">
          <InvitationCode code={code} />
        </div>
        {isHost && (
          <div className="nf-lobby-bar__start">
            <WoodButton isDisabled={!canStart} onClick={room.start}>{t("startMatch")}</WoodButton>
          </div>
        )}
        {isOptionsOpen && (
          <LobbyOptions snapshot={snapshot} onClose={() => setIsOptionsOpen(false)} />
        )}
      </div>
    </>
  );
}
