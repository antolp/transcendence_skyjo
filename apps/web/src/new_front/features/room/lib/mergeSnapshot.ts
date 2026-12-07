import type { LobbySnapshot, SkyjoSnapshot } from "@ft/contracts";

// Only the lobby decides whether a match exists; a frame can only bring a newer revision of it.
export function newestMatch(
  match: SkyjoSnapshot | null,
  frame: SkyjoSnapshot | null | undefined,
): SkyjoSnapshot | null {
  if (!match || !frame) return match;
  const isNewer = frame.matchId === match.matchId && frame.revision > match.revision;
  return isNewer ? frame : match;
}

export function mergeLobbyState(
  previous: LobbySnapshot | null,
  next: LobbySnapshot,
  frame: SkyjoSnapshot | null,
): LobbySnapshot {
  if (previous && previous.roomId === next.roomId && previous.revision > next.revision) {
    return previous;
  }
  const match = newestMatch(newestMatch(next.match, frame), previous?.match);
  return { ...next, match };
}

export function mergeGameFrame(
  previous: LobbySnapshot | null,
  frame: SkyjoSnapshot,
): LobbySnapshot | null {
  if (!previous) return previous;
  const match = newestMatch(previous.match, frame);
  return match === previous.match ? previous : { ...previous, match };
}
