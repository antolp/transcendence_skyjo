import type { TranslationKey } from "../i18n/translations";

const ERROR_KEYS: Readonly<Record<string, TranslationKey>> = {
  USERNAME_TAKEN: "errorUsernameTaken",
  ROOM_FULL: "errorRoomFull",
  LOBBY_NOT_FOUND: "errorLobbyNotFound",
  INVALID_PASSWORD: "errorInvalidPassword",
  ALREADY_IN_LOBBY: "errorAlreadyInLobby",
  PLAYER_COUNT: "errorPlayerCount",
  PLAYERS_OFFLINE: "errorPlayersOffline",
  DECK_TOO_SMALL: "errorDeckTooSmall",
  ILLEGAL_MOVE: "errorIllegalMove",
  STALE_REVISION: "errorStale",
};

// The server answers in English only: its error code picks our translated sentence.
export function errorKey(code: string): TranslationKey {
  return ERROR_KEYS[code] ?? "errorGeneric";
}
