import type { AvatarId } from "@ft/contracts";
import { AVATAR_IMAGES } from "../lib/avatarImages";
import "../styles/cards.css";

type AvatarProps = {
  avatarId: AvatarId;
  alt: string;
  motion?: "none" | "bob" | "hop";
  isMuted?: boolean;
};

// Its size comes from the --avatar-size CSS variable of the parent.
export function Avatar({ avatarId, alt, motion = "none", isMuted = false }: AvatarProps) {
  const mutedClass = isMuted ? "nf-avatar--muted" : "";

  return (
    <img
      className={`nf-avatar nf-avatar--${motion} ${mutedClass}`}
      src={AVATAR_IMAGES[avatarId]}
      alt={alt}
      draggable={false}
    />
  );
}
