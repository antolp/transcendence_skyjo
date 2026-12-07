import { useContext } from "react";
import { RoomContext } from "../lib/roomContext";
import type { Room } from "../room.types";

export function useRoomContext(): Room {
  const room = useContext(RoomContext);
  if (!room) throw new Error("useRoomContext must be used inside a RoomContext provider");
  return room;
}
