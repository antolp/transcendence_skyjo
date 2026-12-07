import { useEffect, useState } from "react";
import type { LobbyMetadata } from "@ft/contracts";
import { listLobbies } from "../../../server";

type PublicLobbies = {
  lobbies: readonly LobbyMetadata[];
  status: "loading" | "ready" | "failed";
  reload: () => void;
};

// The public lobbies currently open on the server.
export function usePublicLobbies(): PublicLobbies {
  const [lobbies, setLobbies] = useState<readonly LobbyMetadata[]>([]);
  const [status, setStatus] = useState<PublicLobbies["status"]>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const abort = new AbortController();
    listLobbies(abort.signal)
      .then(result => {
        setLobbies(result);
        setStatus("ready");
      })
      .catch(() => {
        // An aborted request belongs to a component that is gone: nothing to show.
        if (!abort.signal.aborted) setStatus("failed");
      });
    return () => abort.abort();
  }, [attempt]);

  function reload() {
    setStatus("loading");
    setAttempt(current => current + 1);
  }

  return { lobbies, status, reload };
}
