import type { RoomConnection } from "../../../server";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { LeaveButton } from "../../lobby";
import { SettingsButton } from "../../settings";
import { ConnectionBadge } from "./ConnectionBadge";

type SiteBarProps = {
  // Who is playing, or null inside a lobby where the characters already say it.
  identity: string | null;
  connection: RoomConnection | null;
  canLeave: boolean;
};

// Always on screen: who is playing, connection state, the way out of a lobby and the
// settings. The two buttons close the bar, so they never move: the texts before them
// are the only part that changes width.
export function SiteBar({ identity, connection, canLeave }: SiteBarProps) {
  return (
    <div className="nf-site-bar">
      {identity && (
        <span className="nf-site-bar__item">
          <OutlinedText size="sm"><bdi>{identity}</bdi></OutlinedText>
        </span>
      )}
      {connection && <ConnectionBadge connection={connection} />}
      {canLeave && <LeaveButton />}
      <SettingsButton />
    </div>
  );
}
