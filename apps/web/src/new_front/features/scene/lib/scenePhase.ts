import type { SkyjoSnapshot } from "@ft/contracts";
import type { ScenePhase } from "../scene.types";

type PhaseInput = {
  hasSession: boolean;
  isInRoom: boolean;
  username: string;
  match: SkyjoSnapshot | null;
};

function matchPhase(match: SkyjoSnapshot): ScenePhase {
  switch (match.public.phase.kind) {
    case "setup":
    case "turn":
      return "table";
    case "round-end":
      return "round-end";
    case "match-end":
      return "match-end";
  }
}

// The screen to show follows from what the server says; nothing is stored about it.
export function derivePhase({ hasSession, isInRoom, username, match }: PhaseInput): ScenePhase {
  if (!hasSession) return "loading";
  if (isInRoom) return match ? matchPhase(match) : "lobby";
  return username === "" ? "join" : "choose";
}
