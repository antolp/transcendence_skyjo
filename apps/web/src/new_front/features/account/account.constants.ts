import type { AvatarId } from "@ft/contracts";
import type { TranslationKey } from "../../shared/i18n/translations";

export const UNKNOWN_ERROR = "UNKNOWN";

// Named after what is drawn: the server's "fox" is a cat here, and both pandas look alike.
export const AVATAR_NAME_KEYS: Readonly<Record<AvatarId, TranslationKey>> = {
  panda: "avatarPanda",
  fox: "avatarCat",
  bluePanda: "avatarPanda",
  frog: "avatarFrog",
  monkey: "avatarMonkey",
  pigeon: "avatarPigeon",
  pinkPanda: "avatarPinkPanda",
};
