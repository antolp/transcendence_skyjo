import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLobbyEntry, useSeatAddress } from "../../../useLobbyNavigation";
import { useSession } from "../../../server";
import { useRoom } from "../../room";
import { derivePhase, shownPhase } from "../lib/scenePhase";
import type { SceneState } from "../scene.types";

// Gathers the session, the lobby and the local choices, and works out which screen to show.
export function useScene(): SceneState {
  const browser = useSession();
  const { code, atWelcome, atLobbyMenu } = useLobbyEntry();
  const navigate = useNavigate();
  const [guestName, updateGuestName] = useState("");
  const [dismissedMatchId, setDismissedMatchId] = useState<string | null>(null);
  const { session, changed } = browser;
  const seat = session?.membership;
  const otherLobby = Boolean(code && seat && code !== seat.code);
  const membership = otherLobby ? null : seat ?? null;
  const room = useRoom(membership, session?.guestToken);
  const exitedPlayerId = room.lastExit?.playerId;

  // After losing a seat (kicked, lobby closed, left), read the session again:
  // the server then says we are in no lobby, and the choose screen comes back.
  useEffect(() => {
    if (exitedPlayerId) void changed();
  }, [exitedPlayerId, changed]);

  const isInRoom = membership !== null && membership.playerId !== exitedPlayerId;
  useSeatAddress(code, isInRoom ? membership.code : null);
  const username = session?.kind === "account" ? session.profile.username : guestName;
  const liveMatch = room.snapshot?.match ?? null;
  // "Back to the field" only hides the finished match on this screen.
  const match = liveMatch?.matchId === dismissedMatchId ? null : liveMatch;
  const sessionPhase = derivePhase({ hasSession: session !== null, isInRoom, username, match });

  const phase = shownPhase(sessionPhase, { atWelcome, hasLobbyChoice: atLobbyMenu || otherLobby });

  function setGuestName(name: string) {
    updateGuestName(name);
    if (atWelcome) void navigate("/lobby");
  }

  function openWelcome() {
    void navigate("/");
  }

  function openLobbyMenu() {
    void navigate("/lobby");
  }

  function dismissMatch() {
    setDismissedMatchId(liveMatch?.matchId ?? null);
  }

  return {
    phase,
    browser,
    room,
    isInRoom,
    username,
    match,
    setGuestName,
    openWelcome,
    openLobbyMenu,
    dismissMatch,
  };
}
