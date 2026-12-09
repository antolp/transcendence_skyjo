import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createLobby, fetchLobby, joinRoom, LobbyApiError } from "../../../server";
import type { EnterLobby } from "../choose.types";

const UNKNOWN_ERROR = "UNKNOWN";

// Creates or joins a lobby, then tells the caller so the session can be read again
// private lobbies POST after password
export function useEnterLobby(
  guestToken: string | undefined,
  onEntered: () => Promise<void>,
): EnterLobby {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [privateInviteCode, setPrivateInviteCode] = useState<string | null>(null);

  async function submit(request: () => Promise<{ code: string } | undefined>): Promise<void> {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorCode(null);
    try {
      const admission = await request();
      if (!admission) return;
      void navigate(`/lobby/${admission.code}`, { replace: true });
      await onEntered();
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setErrorCode(cause instanceof LobbyApiError ? cause.code : UNKNOWN_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    isSubmitting,
    errorCode,
    privateInviteCode,
    clearError: () => setErrorCode(null),
    create: input => void submit(() => createLobby(input, guestToken)),
    join: (code, input) => void submit(() => joinRoom(code, input, guestToken)),
    joinInvitation: (code, input, signal) => void submit(async () => {
      const lobby = await fetchLobby(code, signal);
      if (signal.aborted) return;
      if (lobby.visibility === "private") {
        setPrivateInviteCode(code);
        return;
      }
      return joinRoom(code, input, guestToken);
    }),
  };
}
