import { useState, type RefObject } from "react";
import type { SkyjoCommand, SkyjoSnapshot } from "@ft/contracts";
import { performRoomRequest, type RoomLink } from "../../../server";
import {
  addBotRequest,
  commandRequest,
  kickRequest,
  leaveRequest,
  optionsRequest,
  startRequest,
  type RoomRequest,
} from "../lib/roomRequests";
import type { RoomActions } from "../room.types";

// The actions a player can take in a lobby. Only one runs at a time.
export function useRoomActions(
  linkRef: RefObject<RoomLink | null>,
  match: SkyjoSnapshot | null,
): RoomActions {
  const [isBusy, setIsBusy] = useState(false);

  async function run(request: RoomRequest): Promise<boolean> {
    const link = linkRef.current;
    if (!link || isBusy) return false;
    setIsBusy(true);
    const hasSucceeded = await performRoomRequest(link, request);
    setIsBusy(false);
    return hasSucceeded;
  }

  function sendCommand(command: SkyjoCommand) {
    if (match) void run(commandRequest(match, command));
  }

  return {
    isBusy,
    addBot: () => void run(addBotRequest()),
    kick: playerId => void run(kickRequest(playerId)),
    start: () => void run(startRequest()),
    saveOptions: options => run(optionsRequest(options)),
    leave: () => void run(leaveRequest()),
    sendCommand,
  };
}
