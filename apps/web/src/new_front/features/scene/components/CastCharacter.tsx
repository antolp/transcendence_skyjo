import { Avatar } from "../../../shared/components/Avatar";
import { Pin } from "../../../shared/components/Pin";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { cssVars } from "../../../shared/lib/cssVars";
import { KickMenu } from "../../lobby";
import type { CastMember, CastPlacement } from "../scene.types";
import { CharacterName } from "./CharacterName";

type CastCharacterProps = {
  member: CastMember;
  placement: CastPlacement;
  isMenuOpen: boolean;
  onMenuChange: (key: string | null) => void;
};

// One player's character: head, name, and for the host a menu to kick it.
export function CastCharacter({ member, placement, isMenuOpen, onMenuChange }: CastCharacterProps) {
  const { t } = useTranslation();

  const { x, y, layer, depth, motion, nameSide, animation, isActive } = placement;
  // The host tag belongs to the lobby; at the table it would only add noise.
  const isHostShown = layer === "field" && member.isHost;
  const sizeStyle = cssVars({ "avatar-size": `${Math.round(placement.avatarSizePx)}px` });
  // The player whose turn it is breathes like a playable card.
  const avatar = (
    <span className={isActive ? "nf-character__head nf-attention" : "nf-character__head"}>
      <Avatar
        avatarId={member.avatarId}
        alt={member.username}
        motion={animation}
        isMuted={!member.isConnected}
      />
    </span>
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
