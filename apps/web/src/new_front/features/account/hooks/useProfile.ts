import { useState } from "react";
import { LobbyApiError, logout, saveAvatar } from "../../../server";
import { UNKNOWN_ERROR } from "../account.constants";
import type { Profile } from "../account.types";

// What a signed-in player can change about the account. Only one change runs at a time.
export function useProfile(onChange: () => Promise<void>): Profile {
  const [isBusy, setIsBusy] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  async function run(change: () => Promise<void>): Promise<void> {
    if (isBusy) return;
    setIsBusy(true);
    setErrorCode(null);
    try {
      await change();
      await onChange();
    } catch (cause) {
      setErrorCode(cause instanceof LobbyApiError ? cause.code : UNKNOWN_ERROR);
    }
    setIsBusy(false);
  }

  return {
    isBusy,
    errorCode,
    chooseAvatar: avatarId => void run(() => saveAvatar(avatarId)),
    logOut: () => void run(logout),
  };
}
