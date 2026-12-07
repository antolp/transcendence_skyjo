import { useState, type FormEvent } from "react";
import { Notice } from "../../../shared/components/Notice";
import { TextField } from "../../../shared/components/TextField";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { errorKey } from "../../../shared/lib/errorKey";
import type { EnterLobby, Visibility } from "../choose.types";
import { parseCreateInput } from "../lib/lobbyInputs";
import { FormActions } from "./FormActions";
import { VisibilityChoice } from "./VisibilityChoice";

type HostFormProps = {
  enter: EnterLobby;
  guestName: string | null;
  defaultName: string;
  onBack: () => void;
};

// Opens a new lobby: its name, and whether everyone or only invited players can join.
export function HostForm({ enter, guestName, defaultName, onBack }: HostFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(defaultName);
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [password, setPassword] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = parseCreateInput({ name, visibility, password }, guestName);
    setIsInvalid(input === null);
    if (input) enter.create(input);
  }

  return (
    <form className="nf-choose__form" onSubmit={handleSubmit} noValidate>
      <TextField
        label={t("lobbyNameLabel")}
        value={name}
        onChange={setName}
        error={isInvalid ? t("lobbyInvalid") : undefined}
      />
      <VisibilityChoice value={visibility} onChange={setVisibility} />
      {visibility === "private" && (
        <TextField
          label={t("lobbyPasswordLabel")}
          value={password}
          onChange={setPassword}
          isSecret
        />
      )}
      {enter.errorCode && <Notice tone="error">{t(errorKey(enter.errorCode))}</Notice>}
      <FormActions
        submitLabel={t("createLobby")}
        isSubmitting={enter.isSubmitting}
        onBack={onBack}
      />
    </form>
  );
}
