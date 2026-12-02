import { useCallback, useEffect, useRef, useState } from "react";
import { messageFor } from "../lobby/api";
import { readBrowserSession, type PlayerSession } from "../lobby/identity";

//react hook to sync auth sessions accross tabs
export function useSession() {
  const [session, setSession] = useState<PlayerSession | null>(null);
  const [error, setError] = useState("");
  const version = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);

  const refresh = useCallback(async () => {
    const request = ++version.current;
    try {
      const current = await readBrowserSession();
      if (request !== version.current) return;
      setSession(current);
      setError("");
    } catch (cause) {
      if (request === version.current) setError(messageFor(cause));
    }
  }, []);

  useEffect(() => {
    const bus = typeof BroadcastChannel === "function" ? new BroadcastChannel("skyjo-membership") : null;
    channel.current = bus;
    if (bus) bus.onmessage = refresh;
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("pageshow", refresh);
    void refresh();
    const timer = window.setInterval(refresh, 10000);
    return () => {
      version.current++;
      clearInterval(timer);
      bus?.close();
      channel.current = null;
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [refresh]);

  const changed = useCallback(() => {
    channel.current?.postMessage("refresh");
    return refresh();
  }, [refresh]);

  return { session, error, refresh, changed };
}
export type BrowserSession = ReturnType<typeof useSession>;
