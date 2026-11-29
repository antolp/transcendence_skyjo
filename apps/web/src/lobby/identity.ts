import { guestTokenSchema } from "@ft/contracts";
import { issueGuest } from "./api";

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

export async function guestCredential(rejected?: string) {
  const saved = await storedCredential(rejected);
  if (saved) return saved;
  const { token } = await issueGuest();
  return (await storedCredential(rejected, guestTokenSchema.parse(token)))!;
}
