import type { RoomConnection } from "../../../server";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { LeaveButton } from "../../lobby";
import { PRIVACY_PATH, TERMS_PATH } from "../scene.constants";
import { ConnectionBadge } from "./ConnectionBadge";
import { LanguageSwitch } from "./LanguageSwitch";

type SiteBarProps = {
  connection: RoomConnection | null;
  canLeave: boolean;
};

// Always on screen: connection state, language, and the two legal pages.
// During a match it also carries the way out, which the lobby bar holds otherwise.
// The links open a new tab so a running game is never left by accident.
export function SiteBar({ connection, canLeave }: SiteBarProps) {
  const { t } = useTranslation();

  return (
    <div className="nf-site-bar">
      {canLeave && <LeaveButton />}
      {connection && <ConnectionBadge connection={connection} />}
      <LanguageSwitch />
      <nav className="nf-site-bar__item" aria-label={t("legalLinks")}>
        <a className="nf-site-bar__link" href={PRIVACY_PATH} target="_blank" rel="noreferrer">
          <OutlinedText size="sm">{t("privacy")}</OutlinedText>
        </a>
        <a className="nf-site-bar__link" href={TERMS_PATH} target="_blank" rel="noreferrer">
          <OutlinedText size="sm">{t("terms")}</OutlinedText>
        </a>
      </nav>
    </div>
  );
}
