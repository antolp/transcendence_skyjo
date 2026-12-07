import type { AvatarId, SkyjoSnapshot } from "@ft/contracts";
import type { BrowserSession } from "../../server";
import type { PinLayer, PinMotion, StageSize } from "../../shared/shared.types";
import type { FieldSpots } from "../lobby";
import type { Room } from "../room";
import type { NameSide, TableLayout } from "../table";

export type ScenePhase =
  | "loading"
  | "join"
  | "choose"
  | "lobby"
  | "table"
  | "round-end"
  | "match-end";

export type SceneState = {
  phase: ScenePhase;
  browser: BrowserSession;
  room: Room;
  isInRoom: boolean;
  username: string;
  match: SkyjoSnapshot | null;
  setGuestName: (name: string) => void;
  openWelcome: () => void;
  openLobbyMenu: () => void;
  dismissMatch: () => void;
};

export type CastMember = {
  key: string;
  playerId: string | null;
  username: string;
  avatarId: AvatarId;
  isMe: boolean;
  isHost: boolean;
  isConnected: boolean;
  canKick: boolean;
};

export type CastPlacement = {
  x: number;
  y: number;
  layer: PinLayer;
  depth: number;
  motion: PinMotion;
  avatarSizePx: number;
  nameSide: NameSide;
  animation: "none" | "bob" | "hop";
  isActive: boolean;
};

export type CastContext = {
  phase: ScenePhase;
  stage: StageSize;
  spots: FieldSpots;
  layout: TableLayout;
  match: SkyjoSnapshot | null;
};
