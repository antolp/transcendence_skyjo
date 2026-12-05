import { Avatar } from "../../../shared/components/Avatar";
import { cssVars } from "../../../shared/lib/cssVars";
import type { Leap } from "../../table";
import type { CastMember, CastPlacement } from "../scene.types";

type CharacterHeadProps = {
  member: CastMember;
  placement: CastPlacement;
  leap: Leap | null;
  leapKey: string;
};

// The head of a character. It breathes when it is its turn, and leaps to the slot where
// it has just put a card.
export function CharacterHead({ member, placement, leap, leapKey }: CharacterHeadProps) {
  const classNames = ["nf-character__head"];
  if (placement.isActive) classNames.push("nf-attention");
  if (leap) classNames.push("nf-leap");
  const leapStyle = leap
    ? cssVars({
        "leap-seat-x": `${leap.seatX}px`,
        "leap-slot-x": `${leap.slotX}px`,
        "leap-y": `${leap.y}px`,
      })
    : undefined;

  return (
    // A new key for each jump: the animation starts again.
    <span key={leap ? leapKey : "still"} className={classNames.join(" ")} style={leapStyle}>
      <Avatar
        avatarId={member.avatarId}
        alt={member.username}
        motion={placement.animation}
        isMuted={!member.isConnected}
      />
    </span>
  );
}
