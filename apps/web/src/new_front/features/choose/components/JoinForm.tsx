import { useState, type FormEvent } from "react";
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

const WRONG_PASSWORD = "INVALID_PASSWORD";

// Joins a lobby with its invitation code, or by picking a public one.
export function JoinForm({ initialCode, enter, guestName, onBack }: JoinFormProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState(initialCode);
  const [password, setPassword] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  // The password field appears once the server has said the lobby needs one.
  const isPasswordShown = password !== "" || enter.errorCode === WRONG_PASSWORD;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lobbyCode = parseLobbyCode(code);
    const input = parseJoinInput(password, guestName);
    setIsInvalid(lobbyCode === null);
    if (lobbyCode && input) enter.join(lobbyCode, input);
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
        onChange={setCode}
        placeholder={t("codePlaceholder")}
        error={isInvalid ? t("codeInvalid") : undefined}
      />
      {isPasswordShown && (
        <TextField
          label={t("lobbyPasswordLabel")}
          value={password}
          onChange={setPassword}
          isSecret
        />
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
