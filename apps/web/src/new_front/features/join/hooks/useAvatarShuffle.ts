import { useEffect, useState } from "react";
import { DEFAULT_AVATAR, type AvatarId } from "@ft/contracts";
import { SHUFFLE_AVATARS, SHUFFLE_INTERVAL_MS } from "../join.constants";

type AvatarShuffle = {
  avatarId: AvatarId;
};

// Cycles through the avatars at a steady pace.
export function useAvatarShuffle(): AvatarShuffle {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex(current => (current + 1) % SHUFFLE_AVATARS.length);
    }, SHUFFLE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  return { avatarId: SHUFFLE_AVATARS[index] ?? DEFAULT_AVATAR };
}
