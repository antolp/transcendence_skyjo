import type { AvatarId } from "@ft/contracts";
import { AVATAR_CHOICES, AVATAR_IMAGES } from "../../../shared/lib/avatarImages";

// The portrait `step` places after (1) or before (-1) the given one, going round the list.
// Compared by drawing: an avatar without its own one counts as the head it borrows.
export function steppedAvatar(avatarId: AvatarId, step: 1 | -1): AvatarId {
  const index = AVATAR_CHOICES.findIndex(choice => AVATAR_IMAGES[choice] === AVATAR_IMAGES[avatarId]);
  const count = AVATAR_CHOICES.length;
  return AVATAR_CHOICES[(Math.max(0, index) + step + count) % count] ?? avatarId;
}
