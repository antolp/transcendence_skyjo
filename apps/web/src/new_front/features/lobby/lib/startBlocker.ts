import { deckSize, minimumDeckSize, type LobbySnapshot } from "@ft/contracts";
import type { TranslationKey } from "../../../shared/i18n/translations";
import { MAX_MATCH_PLAYERS, MIN_MATCH_PLAYERS } from "../lobby.constants";

// Why the host cannot start yet, or null when the match can start.
export function startBlocker(snapshot: LobbySnapshot): TranslationKey | null {
  const { players, settings } = snapshot;
  if (players.length < MIN_MATCH_PLAYERS) return "startNeedsPlayers";
  if (players.length > MAX_MATCH_PLAYERS) return "startTooMany";
  if (players.some(player => !player.connected)) return "startNeedsOnline";
  if (deckSize(settings.deckCounts) < minimumDeckSize(players.length)) return "errorDeckTooSmall";
  return null;
}
