import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import type { CurrentMembership } from "@ft/contracts";
import { currentMembership, LobbyApiError, messageFor } from "./api";
import { guestCredential } from "./identity";

type Session = { token: string; membership: CurrentMembership | null };
export function useGuest() {
  const { pathname } = useLocation();
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState("");
  const version = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++version.current;
    try {
      let token = await guestCredential();
      let result;
      try { result = await currentMembership(token); }
      catch (cause) {
        if (!(cause instanceof LobbyApiError) || cause.code !== "UNAUTHORIZED") throw cause;
        // An explicitly replaced server signing key invalidates the old credential.
        token = await guestCredential(token);
        result = await currentMembership(token);
      }
      if (request === version.current) {
        setSession(previous => previous?.token === token && previous.membership?.playerId === result.membership?.playerId
          ? previous : { token, membership: result.membership });
        setError("");
      }
    } catch (cause) { if (request === version.current) setError(messageFor(cause)); }
  }, []);

  useEffect(() => {
    void refresh();
    return () => { version.current++; };
  }, [pathname, refresh]);

  return { session, error, refresh, changed: refresh };
}
export type GuestSession = ReturnType<typeof useGuest>;
