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

type Address = {
  atWelcome: boolean;
  hasLobbyChoice: boolean;
};

// The address can ask for the other of the two screens shown outside a lobby: the welcome
// page always shows the first one (name or account), and a lobby address the waiting room.
export function shownPhase(phase: ScenePhase, { atWelcome, hasLobbyChoice }: Address): ScenePhase {
  if (phase === "choose" && atWelcome) return "join";
  if (phase === "join" && hasLobbyChoice) return "choose";
  return phase;
}
