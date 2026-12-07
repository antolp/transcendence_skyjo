import { useState, type FormEvent } from "react";
import { usernameSchema } from "@ft/contracts";
import { TextField } from "../../../shared/components/TextField";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { AvatarShuffle } from "./AvatarShuffle";
import "../join.css";

type JoinPanelProps = {
  onSubmit: (username: string) => void;
};

// First screen: the player picks the name shown to the others.
export function JoinPanel({ onSubmit }: JoinPanelProps) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Same schema as the server: what passes here passes there.
    const result = usernameSchema.safeParse(name);
    setIsInvalid(!result.success);
    if (result.success) onSubmit(result.data);
  }

  return (
    <div className="nf-join">
      <AvatarShuffle />
      <form className="nf-join__form" onSubmit={handleSubmit} noValidate>
        <TextField
          label={t("usernameLabel")}
          value={name}
          onChange={setName}
          placeholder={t("usernamePlaceholder")}
          error={isInvalid ? t("usernameInvalid") : undefined}
        />
        <WoodButton type="submit" size="lg">{t("play")}</WoodButton>
      </form>
    </div>
  );
}
