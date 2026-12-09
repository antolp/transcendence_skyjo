import { useEffect, useRef, useState, type FormEvent } from "react";
import type { LobbyMetadata } from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { TextField } from "../../../shared/components/TextField";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { errorKey } from "../../../shared/lib/errorKey";
import type { EnterLobby } from "../choose.types";
import { parseJoinInput, parseLobbyCode } from "../lib/lobbyInputs";
import { FormActions } from "./FormActions";
import { PublicLobbyList } from "./PublicLobbyList";

type JoinFormProps = {
  initialCode: string;
  enter: EnterLobby;
  guestName: string | null;
  onBack: () => void;
};

// Joins a lobby with its invitation code, or by picking a public one.
export function JoinForm({ initialCode, enter, guestName, onBack }: JoinFormProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState(initialCode);
  const [password, setPassword] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);
  const [isPasswordInvalid, setIsPasswordInvalid] = useState(false);
  const lookup = useRef<AbortController | null>(null);

  useEffect(() => () => lookup.current?.abort(), []);

  const lobbyCode = parseLobbyCode(code);
  const needsPassword = lobbyCode !== null && lobbyCode === enter.privateInviteCode;

  function changeCode(next: string) {
    if (parseLobbyCode(next) !== lobbyCode) {
      lookup.current?.abort();
      changePassword("");
      enter.clearError();
    }
    setCode(next);
    setIsInvalid(false);
  }

  function changePassword(next: string) {
    setPassword(next);
    setIsPasswordInvalid(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enter.isSubmitting) return;
    setIsInvalid(lobbyCode === null);
    if (!lobbyCode) return;

    const input = parseJoinInput(needsPassword ? password : "", guestName);
    if (needsPassword) {
      if (input?.password) enter.join(lobbyCode, input);
      else setIsPasswordInvalid(true);
    } else if (input) {
      const controller = new AbortController();
      lookup.current = controller;
      enter.joinInvitation(lobbyCode, input, controller.signal);
    }
  }

  function handlePick(lobby: LobbyMetadata) {
    const input = parseJoinInput("", guestName);
    if (input) enter.join(lobby.code, input);
  }

  return (
    <form className="nf-choose__form" onSubmit={handleSubmit} noValidate>
      <TextField
        label={t("codeLabel")}
        value={code}
        onChange={changeCode}
        placeholder={t("codePlaceholder")}
        error={isInvalid ? t("codeInvalid") : undefined}
      />
      {needsPassword && (
        <>
          {!isPasswordInvalid && !enter.errorCode && <Notice tone="info">{t("passwordNeeded")}</Notice>}
          <TextField
            label={t("lobbyPasswordLabel")}
            value={password}
            onChange={changePassword}
            error={isPasswordInvalid ? t("passwordNeeded") : undefined}
            isSecret
            autoFocus
          />
        </>
      )}
      {enter.errorCode && <Notice tone="error">{t(errorKey(enter.errorCode))}</Notice>}
      <FormActions
        submitLabel={t("joinLobby")}
        isSubmitting={enter.isSubmitting}
        onBack={onBack}
      />
      <PublicLobbyList isDisabled={enter.isSubmitting} onPick={handlePick} />
    </form>
  );
}
