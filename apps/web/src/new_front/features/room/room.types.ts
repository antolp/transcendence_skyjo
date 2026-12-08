import type { LobbySnapshot, SkyjoCommand, UpdateLobbyOptions } from "@ft/contracts";
import type { RoomConnection, RoomExit } from "../../server";

// Why a player lost a seat, kept with the seat it was about.
export type RoomExitRecord = { playerId: string; reason: RoomExit };

export type RoomActions = {
  isBusy: boolean;
  addBot: () => void;
  kick: (playerId: string) => void;
  start: () => void;
  // Resolves to whether the server accepted the options.
  saveOptions: (options: UpdateLobbyOptions) => Promise<boolean>;
  leave: () => void;
  sendCommand: (command: SkyjoCommand) => void;
};

export type Room = RoomActions & {
  code: string | null;
  snapshot: LobbySnapshot | null;
  connection: RoomConnection;
  errorCode: string | null;
  lastExit: RoomExitRecord | null;
};
