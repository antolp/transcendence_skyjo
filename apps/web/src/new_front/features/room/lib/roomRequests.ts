import type { SkyjoCommand, SkyjoSnapshot, UpdateLobbyOptions } from "@ft/contracts";
import {
  addBot,
  kickPlayer,
  leaveLobby,
  LobbyApiError,
  refreshRoom,
  saveLobbyOptions,
  sendGameCommand,
  startMatch,
  type RoomLink,
} from "../../../server";

export type RoomRequest = (link: RoomLink) => Promise<void>;

export function addBotRequest(): RoomRequest {
  return async link => {
    await addBot(link.membership, link.guestToken);
    await refreshRoom(link);
  };
}

export function kickRequest(playerId: string): RoomRequest {
  return async link => {
    await kickPlayer(link.membership, link.guestToken, playerId);
    await refreshRoom(link);
  };
}

export function startRequest(): RoomRequest {
  return async link => {
    await startMatch(link.membership, link.guestToken);
    await refreshRoom(link);
  };
}

// The revision in the options proves they were edited from the settings the server still has.
export function optionsRequest(options: UpdateLobbyOptions): RoomRequest {
  return async link => {
    await saveLobbyOptions(link.membership, link.guestToken, options);
    await refreshRoom(link);
  };
}

export function leaveRequest(): RoomRequest {
  return async link => {
    // Tells the link that the coming "lobby closed" event is our own doing.
    link.isLeaving = true;
    await leaveLobby(link.membership, link.guestToken);
  };
}

// The revision proves the command was chosen on the state the server still has.
export function commandRequest(match: SkyjoSnapshot, command: SkyjoCommand): RoomRequest {
  const request = { matchId: match.matchId, expectedRevision: match.revision, command };
  return async link => {
    const ack = await sendGameCommand(link.socket, request);
    if (!ack.ok) throw new LobbyApiError(ack.error.code, ack.error.message);
  };
}
