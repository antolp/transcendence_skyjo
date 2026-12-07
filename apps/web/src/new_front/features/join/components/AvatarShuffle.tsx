import { Avatar } from "../../../shared/components/Avatar";
import { useAvatarShuffle } from "../hooks/useAvatarShuffle";

// Decorative: a head that keeps changing while the player picks a name.
export function AvatarShuffle() {
  const { avatarId } = useAvatarShuffle();

  return (
    <div className="nf-join__head" aria-hidden="true">
      {/* The key restarts the pop animation each time the head changes. */}
      <div key={avatarId} className="nf-pop-in">
        <Avatar avatarId={avatarId} alt="" />
      </div>
    </div>
  );
}
