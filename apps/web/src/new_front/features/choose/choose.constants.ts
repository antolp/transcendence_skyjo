import type { TranslationKey } from "../../shared/i18n/translations";
import type { LobbySearch, LobbySort, LobbyStatus } from "./choose.types";

export const DEFAULT_LOBBY_SEARCH: LobbySearch = {
  name: "",
  status: "all",
  sort: "newest",
  hidesFull: false,
};

export const STATUS_KEYS: Readonly<Record<LobbyStatus, TranslationKey>> = {
  waiting: "statusWaiting",
  playing: "statusPlaying",
  finished: "statusFinished",
};

export const STATUS_FILTER_KEYS: Readonly<Record<LobbySearch["status"], TranslationKey>> = {
  all: "filterStatusAll",
  waiting: "filterStatusWaiting",
  playing: "filterStatusPlaying",
  finished: "filterStatusFinished",
};

export const SORT_KEYS: Readonly<Record<LobbySort, TranslationKey>> = {
  newest: "sortNewest",
  name: "sortName",
  players: "sortPlayers",
};
