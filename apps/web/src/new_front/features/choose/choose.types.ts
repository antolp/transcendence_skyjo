import type { CreateLobbyInput, JoinRoomInput, LobbyMetadata } from "@ft/contracts";

export type ChooseMode = "menu" | "host" | "join";
export type Visibility = CreateLobbyInput["visibility"];

export type HostFields = {
  name: string;
  visibility: Visibility;
  password: string;
};

export type EnterLobby = {
  isSubmitting: boolean;
  errorCode: string | null;
  privateInviteCode: string | null;
  clearError: () => void;
  create: (input: CreateLobbyInput) => void;
  join: (code: string, input: JoinRoomInput) => void;
  joinInvitation: (code: string, input: JoinRoomInput, signal: AbortSignal) => void;
};

export type LobbyStatus = LobbyMetadata["matchStatus"];
export type LobbySort = "newest" | "name" | "players";

// What the player asks of the list of public lobbies.
export type LobbySearch = {
  name: string;
  status: LobbyStatus | "all";
  sort: LobbySort;
  hidesFull: boolean;
};
