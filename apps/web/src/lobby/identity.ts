import { guestTokenSchema, type SessionInfo } from "@ft/contracts";
import { fetchSession, issueGuest, LobbyApiError } from "./api";

// The compare-and-store happens in one read/write transaction across all tabs.
// Two first visits may request credentials, but both use the same winning token.
async function storedCredential(rejected?: string, candidate?: string): Promise<string | undefined> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open("skyjo-guest", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("identity");
    open.onerror = () => reject(new Error("Cannot open guest identity storage"));
    open.onsuccess = () => resolve(open.result);
  });
  try {
    return await new Promise<string | undefined>((resolve, reject) => {
      const tx = db.transaction("identity", candidate ? "readwrite" : "readonly");
      const store = tx.objectStore("identity");
      const get = store.get("token");
      let chosen: string | undefined;
      get.onsuccess = () => {
        if (get.result !== rejected && guestTokenSchema.safeParse(get.result).success) chosen = get.result;
        else if (candidate) { store.put(candidate, "token"); chosen = candidate; }
      };
      tx.oncomplete = () => resolve(chosen);
      tx.onabort = () => reject(tx.error ?? new Error("Cannot save the guest credential"));
    });
  } finally { db.close(); }
}

async function guestCredential(rejected?: string) {
  const saved = await storedCredential(rejected);
  if (saved) return saved;
  const { token } = await issueGuest();
  return (await storedCredential(rejected, guestTokenSchema.parse(token)))!;
}

export type PlayerSession = SessionInfo & { guestToken: string | undefined };

export async function readBrowserSession(): Promise<PlayerSession> {
  // An account cookie still works when guest storage is unavailable.
  let token = await guestCredential().catch(() => undefined);
  let session: SessionInfo;
  try {
    session = await fetchSession(token);
  } catch (error) {
    if (!(error instanceof LobbyApiError) || error.code !== "UNAUTHORIZED") throw error;
    // Replace a rejected guest credential once, using the same token across tabs.
    token = await guestCredential(token);
    session = await fetchSession(token);
  }
  return { ...session, guestToken: session.kind === "guest" ? token : undefined };
}
