import type { CreateLobbyInput, JoinRoomInput } from "@ft/contracts";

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
  create: (input: CreateLobbyInput) => void;
  join: (code: string, input: JoinRoomInput) => void;
};
