import { Pin } from "../../../shared/components/Pin";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { cssVars } from "../../../shared/lib/cssVars";
import { KickMenu } from "../../lobby";
import type { Leap } from "../../table";
import type { CastMember, CastPlacement } from "../scene.types";
import { CharacterHead } from "./CharacterHead";
import { CharacterName } from "./CharacterName";

type CastCharacterProps = {
  member: CastMember;
  placement: CastPlacement;
  leap: Leap | null;
  leapKey: string;
  isMenuOpen: boolean;
  onMenuChange: (key: string | null) => void;
};

// One player's character: head, name, and for the host a menu to kick it.
export function CastCharacter(props: CastCharacterProps) {
  const { member, placement, leap, leapKey, isMenuOpen, onMenuChange } = props;
  const { t } = useTranslation();

  const { x, y, layer, depth, motion, nameSide, isActive } = placement;
  // The host tag belongs to the lobby; at the table it would only add noise.
  const isHostShown = layer === "field" && member.isHost;
  const sizeStyle = cssVars({ "avatar-size": `${Math.round(placement.avatarSizePx)}px` });
  const avatar = (
    <CharacterHead member={member} placement={placement} leap={leap} leapKey={leapKey} />
  );

  return (
    <Pin x={x} y={y} layer={layer} depth={depth} motion={motion}>
      <div className={`nf-character nf-character--${nameSide} nf-pop-in`} style={sizeStyle}>
        {member.canKick && member.playerId ? (
          <button
            type="button"
            className="nf-character__pick"
            aria-label={t("playerOptions", { name: member.username })}
            aria-expanded={isMenuOpen}
            onClick={() => onMenuChange(member.key)}
          >
            {avatar}
          </button>
        ) : avatar}
        <CharacterName member={member} isActive={isActive} isHostShown={isHostShown} />
        {isMenuOpen && member.playerId && (
          <KickMenu
            playerId={member.playerId}
            playerName={member.username}
            onClose={() => onMenuChange(null)}
          />
        )}
      </div>
    </Pin>
  );
}
