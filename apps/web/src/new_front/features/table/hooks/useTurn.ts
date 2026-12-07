import type { SkyjoCommand, SkyjoSnapshot } from "@ft/contracts";
import { useRoomContext } from "../../room";
import { describeTurn, lockTurn } from "../lib/turnView";
import type { TurnView } from "../table.types";

type Turn = {
  turn: TurnView;
  isSeated: boolean;
  isLocked: boolean;
  sendCommand: (command: SkyjoCommand) => void;
};

// What the viewer can play now, already blocked while the room cannot take a command.
export function useTurn(match: SkyjoSnapshot): Turn {
  const room = useRoomContext();
  const isLocked = room.isBusy || room.connection !== "joined";
  const described = describeTurn(match);
  const turn = isLocked ? lockTurn(described) : described;

  return { turn, isSeated: match.you !== null, isLocked, sendCommand: room.sendCommand };
}
