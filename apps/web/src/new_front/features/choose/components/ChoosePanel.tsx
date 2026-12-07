import { Link } from "react-router-dom";
import { useLobbyEntry } from "../../../useLobbyNavigation";
import { Notice } from "../../../shared/components/Notice";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import type { TranslationKey } from "../../../shared/i18n/translations";
import type { PlayerSession } from "../../../server";
import { useEnterLobby } from "../hooks/useEnterLobby";
import { ChooseMenu } from "./ChooseMenu";
import { HostForm } from "./HostForm";
import { JoinForm } from "./JoinForm";
import "../choose.css";

type ChoosePanelProps = {
  session: PlayerSession;
  username: string;
  noticeKey: TranslationKey | null;
  onEntered: () => Promise<void>;
  onRename: () => void;
};

// Second screen: host a game or join one.
export function ChoosePanel({
  session,
  username,
  noticeKey,
  onEntered,
  onRename,
}: ChoosePanelProps) {
  const { t } = useTranslation();
  const { code, mode, chooseMode } = useLobbyEntry();
  const enter = useEnterLobby(session.guestToken, onEntered);

  // Only guests send a name: an account already has one on the server.
  const isGuest = session.kind === "guest";
  const guestName = isGuest ? username : null;
  const defaultName = t("defaultLobbyName", { name: username });

  function handleBack() {
    chooseMode("menu");
  }

  if (code && session.membership && session.membership.code !== code) {
    return (
      <div className="nf-choose">
        <Notice tone="info">{t("errorAlreadyInLobby")}</Notice>
        <Link to={`/lobby/${session.membership.code}`}>{session.membership.name}</Link>
      </div>
    );
  }

  return (
    <div className="nf-choose">
      {noticeKey && <Notice tone="info">{t(noticeKey)}</Notice>}
      {mode === "menu" && <ChooseMenu onPick={chooseMode} onRename={isGuest ? onRename : null} />}
      {mode === "host" && (
        <HostForm
          enter={enter}
          guestName={guestName}
          defaultName={defaultName}
          onBack={handleBack}
        />
      )}
      {mode === "join" && <JoinForm key={code} initialCode={code ?? ""} enter={enter} guestName={guestName} onBack={handleBack} />}
    </div>
  );
}
