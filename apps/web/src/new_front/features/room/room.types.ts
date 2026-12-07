import type { LobbySnapshot, SkyjoCommand } from "@ft/contracts";
import type { RoomConnection, RoomExit } from "../../server";

// Why a player lost a seat, kept with the seat it was about.
export type RoomExitRecord = { playerId: string; reason: RoomExit };

export type RoomActions = {
  isBusy: boolean;
  kick: (playerId: string) => void;
  start: () => void;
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
