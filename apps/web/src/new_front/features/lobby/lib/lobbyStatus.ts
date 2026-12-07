import type { LobbySnapshot } from "@ft/contracts";
import type { TranslationKey } from "../../../shared/i18n/translations";
import { startBlocker } from "./startBlocker";

// The one line that says where the lobby stands. The host reads what is still missing,
// or that the match can start; a guest can only wait for the host.
export function lobbyStatus(snapshot: LobbySnapshot): TranslationKey {
  if (!snapshot.you.isAdmin) return "lobbyWaitingHost";
  return startBlocker(snapshot) ?? "lobbyReady";
}
