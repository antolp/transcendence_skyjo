import type { RoomConnection } from "../../../server";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { StatusDot } from "../../../shared/components/StatusDot";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import type { TranslationKey } from "../../../shared/i18n/translations";

type ConnectionBadgeProps = {
  connection: RoomConnection;
};

const CONNECTION_KEYS: Readonly<Record<RoomConnection, TranslationKey>> = {
  joined: "connectionJoined",
  joining: "connectionJoining",
  disconnected: "connectionDisconnected",
};

// Says whether the live link with the server is up, so a frozen table is never a mystery.
export function ConnectionBadge({ connection }: ConnectionBadgeProps) {
  const { t } = useTranslation();

  return (
    <span className="nf-site-bar__item" role="status">
      <StatusDot isOn={connection === "joined"} />
      <OutlinedText size="sm">{t(CONNECTION_KEYS[connection])}</OutlinedText>
    </span>
  );
}
