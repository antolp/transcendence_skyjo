import {
  createLobbySchema,
  joinRoomSchema,
  lobbyCodeSchema,
  type CreateLobbyInput,
  type JoinRoomInput,
} from "@ft/contracts";
import type { HostFields } from "../choose.types";

// Each function checks a form with the schema the server uses, and returns null when it fails.
// `guestName` is null for a signed-in account: the server then uses the account's own name.

export function parseCreateInput(
  fields: HostFields,
  guestName: string | null,
): CreateLobbyInput | null {
  const result = createLobbySchema.safeParse({
    name: fields.name,
    visibility: fields.visibility,
    ...(fields.visibility === "private" ? { password: fields.password } : {}),
    ...(guestName ? { username: guestName } : {}),
  });
  return result.success ? result.data : null;
}

export function parseJoinInput(password: string, guestName: string | null): JoinRoomInput | null {
  const result = joinRoomSchema.safeParse({
    ...(password ? { password } : {}),
    ...(guestName ? { username: guestName } : {}),
  });
  return result.success ? result.data : null;
}

export function parseLobbyCode(code: string): string | null {
  const result = lobbyCodeSchema.safeParse(code);
  return result.success ? result.data : null;
}
