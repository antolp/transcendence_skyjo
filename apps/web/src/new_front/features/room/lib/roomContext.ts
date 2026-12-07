import { createContext } from "react";
import type { Room } from "../room.types";

export const RoomContext = createContext<Room | null>(null);
