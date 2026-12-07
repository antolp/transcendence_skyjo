import { useEffect, useRef, useState, type RefObject } from "react";
import type { LobbyMembership, LobbySnapshot } from "@ft/contracts";
import {
  closeRoomLink,
  openRoomLink,
  type RoomConnection,
  type RoomLink,
} from "../../../server";
import { mergeGameFrame, mergeLobbyState } from "../lib/mergeSnapshot";
import type { RoomExitRecord } from "../room.types";

type RoomLinkState = {
  linkRef: RefObject<RoomLink | null>;
  snapshot: LobbySnapshot | null;
  connection: RoomConnection;
  errorCode: string | null;
  lastExit: RoomExitRecord | null;
};

// Keeps one live connection to the lobby of this membership, and mirrors it into state.
export function useRoomLink(
  membership: LobbyMembership | null,
  guestToken: string | undefined,
): RoomLinkState {
  const [snapshot, setSnapshot] = useState<LobbySnapshot | null>(null);
  const [connection, setConnection] = useState<RoomConnection>("joining");
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [lastExit, setLastExit] = useState<RoomExitRecord | null>(null);
  const linkRef = useRef<RoomLink | null>(null);
  const roomId = membership?.roomId;
  const code = membership?.code;
  const playerId = membership?.playerId;

  useEffect(() => {
    if (!roomId || !code || !playerId) return;
    const link = openRoomLink({ roomId, code, playerId }, guestToken, {
      onLobbyState: (next, frame) => setSnapshot(old => mergeLobbyState(old, next, frame)),
      onGameFrame: frame => setSnapshot(old => mergeGameFrame(old, frame)),
      onConnection: setConnection,
      onError: setErrorCode,
      onExit: reason => setLastExit({ playerId, reason }),
    });
    linkRef.current = link;
    return () => {
      closeRoomLink(link);
      linkRef.current = null;
    };
  }, [roomId, code, playerId, guestToken]);

  // A snapshot of a previous seat must never be shown for the current one.
  const liveSnapshot = snapshot?.you.id === playerId ? snapshot : null;

  return { linkRef, snapshot: liveSnapshot, connection, errorCode, lastExit };
}
