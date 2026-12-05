import type { SkyjoSnapshot } from "@ft/contracts";
import { playEffect } from "./audioManager";

// The player whose turn it is, or null outside of a turn.
function turnPlayerOf(match: SkyjoSnapshot | null): string | null {
  const phase = match?.public.phase;
  return phase?.kind === "turn" ? phase.playerId : null;
}

// Tells the viewer that their turn starts: played once, when the turn comes to them.
export function playTurnSounds(previous: SkyjoSnapshot | null, match: SkyjoSnapshot) {
  const viewerId = match.you?.playerId ?? null;
  const isMine = viewerId !== null && turnPlayerOf(match) === viewerId;
  if (isMine && turnPlayerOf(previous) !== viewerId) playEffect("turnStart");
}
