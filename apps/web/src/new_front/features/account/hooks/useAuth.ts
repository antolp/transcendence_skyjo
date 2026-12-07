import { useState } from "react";
import { LobbyApiError, signIn, type AuthMode } from "../../../server";
import { UNKNOWN_ERROR } from "../account.constants";
import type { Auth, AuthInput } from "../account.types";

// Logs in or registers, then tells the caller so the session can be read again.
// The guest token proves which guest becomes this account.
export function useAuth(guestToken: string | undefined, onSignedIn: () => Promise<void>): Auth {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  async function send(mode: AuthMode, input: AuthInput): Promise<void> {
    if (isSubmitting || !guestToken) return;
    setIsSubmitting(true);
    setErrorCode(null);
    try {
      await signIn(mode, input, guestToken);
      await onSignedIn();
    } catch (cause) {
      setErrorCode(cause instanceof LobbyApiError ? cause.code : UNKNOWN_ERROR);
    }
    setIsSubmitting(false);
  }

  return { isSubmitting, errorCode, submit: (mode, input) => void send(mode, input) };
}
