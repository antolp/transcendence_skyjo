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
  const channel = useRef<BroadcastChannel | null>(null);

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
    const bus = typeof BroadcastChannel === "function" ? new BroadcastChannel("skyjo-membership") : null;
    channel.current = bus;
    if (bus) bus.onmessage = refresh;
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      version.current++;
      bus?.close();
      channel.current = null;
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [refresh]);
  const membershipCode = session?.membership?.code;
  useEffect(() => {
    void refresh();
    //The active room already rechecks its full state. Other pages need to
    //	notice a membership expiring while they have no authenticated socket
    if (membershipCode && pathname === `/lobby/${membershipCode}`)
		return;
    const timer = window.setInterval(refresh, 10000);
    return () => clearInterval(timer);
  }, [pathname, membershipCode, refresh]);

  const changed = useCallback(() => {
    channel.current?.postMessage("refresh");
    return refresh();
  }, [refresh]);
  return { session, error, refresh, changed };
}
export type GuestSession = ReturnType<typeof useGuest>;
