import type { LobbyMembership } from "@ft/contracts";
import type { Room } from "../room.types";
import { useRoomActions } from "./useRoomActions";
import { useRoomLink } from "./useRoomLink";

// Everything about the lobby the player sits in. With no membership, it stays empty.
export function useRoom(membership: LobbyMembership | null, guestToken: string | undefined): Room {
  const { linkRef, snapshot, connection, errorCode, lastExit } = useRoomLink(
    membership,
    guestToken,
  );
  const actions = useRoomActions(linkRef, snapshot?.match ?? null);

  return { ...actions, code: membership?.code ?? null, snapshot, connection, errorCode, lastExit };
}
