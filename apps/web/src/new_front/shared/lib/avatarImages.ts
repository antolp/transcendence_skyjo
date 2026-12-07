import type { AvatarId } from "@ft/contracts";
import cat from "../../assets/avatars/cat.png";
import frog from "../../assets/avatars/frog.png";
import monkey from "../../assets/avatars/monkey.png";
import panda from "../../assets/avatars/panda.png";
import pigeon from "../../assets/avatars/pigeon.png";
import pink from "../../assets/avatars/pink.png";

// The mockup has no blue panda and draws a cat where the server says "fox".
export const AVATAR_IMAGES: Readonly<Record<AvatarId, string>> = {
  panda,
  fox: cat,
  bluePanda: panda,
  frog,
  monkey,
  pigeon,
  pinkPanda: pink,
};
