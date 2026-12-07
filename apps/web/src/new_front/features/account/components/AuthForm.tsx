import { useState, type FormEvent } from "react";
import type { AuthMode } from "../../../server";
import { Notice } from "../../../shared/components/Notice";
import { SquareButton } from "../../../shared/components/SquareButton";
import { TextField } from "../../../shared/components/TextField";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { errorKey } from "../../../shared/lib/errorKey";
import { useAuth } from "../hooks/useAuth";
import { parseAuthInput } from "../lib/authInputs";
import "../account.css";

type AuthFormProps = {
  mode: AuthMode;
  guestToken: string | undefined;
  onSignedIn: () => Promise<void>;
  onBack: () => void;
};

// Logs into an account, or creates one: registering only adds the username field.
export function AuthForm({ mode, guestToken, onSignedIn, onBack }: AuthFormProps) {
  const { t } = useTranslation();
  const auth = useAuth(guestToken, onSignedIn);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  const isRegistering = mode === "register";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = parseAuthInput(mode, { email, username, password });
    setIsInvalid(input === null);
    if (input) auth.submit(mode, input);
  }

  return (
    <form className="nf-account__form" onSubmit={handleSubmit} noValidate>
      <TextField
        label={t("emailLabel")}
        value={email}
        onChange={setEmail}
        kind="email"
        autoComplete="username"
      />
      {isRegistering && (
        <TextField
          label={t("accountUsernameLabel")}
          value={username}
          onChange={setUsername}
          placeholder={t("usernamePlaceholder")}
          autoComplete="nickname"
        />
      )}
      <TextField
        label={isRegistering ? t("newPasswordLabel") : t("passwordLabel")}
        value={password}
        onChange={setPassword}
        isSecret
        autoComplete={isRegistering ? "new-password" : "current-password"}
      />
      {isInvalid && (
        <Notice tone="error">{isRegistering ? t("registerInvalid") : t("loginInvalid")}</Notice>
      )}
      {auth.errorCode && <Notice tone="error">{t(errorKey(auth.errorCode))}</Notice>}
      <div className="nf-account__actions">
        <SquareButton icon="back" label={t("back")} variant="alt" onClick={onBack} />
        <WoodButton type="submit" size="lg" isDisabled={auth.isSubmitting}>
          {isRegistering ? t("register") : t("logIn")}
        </WoodButton>
      </div>
    </form>
  );
}
