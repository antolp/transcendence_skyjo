import { useState, type FormEvent } from "react";
import { DEFAULT_AVATAR, loginSchema, registrationSchema, type SessionInfo } from "@ft/contracts";
import { messageFor, signIn, type AuthMode } from "../lobby/api";
import { Avatar } from "./Avatar";
import { useLanguage, useDirection} from "../context/LanguageContext";

type GuestAccountProps = {
  guestToken: string;
  lobbyName: string | undefined;
  onSuccess(session: SessionInfo): Promise<void>;
};

export function GuestAccount(props: GuestAccountProps) {
  const [mode, setMode] = useState<AuthMode | null>(null);
  if (mode) return <AuthForm {...props} mode={mode} onCancel={() => setMode(null)} />;
  return <>
    <Avatar id={DEFAULT_AVATAR} /> Guest{" "}
    <button type="button" onClick={() => setMode("login")}>Log in</button>{" "}
    <button type="button" onClick={() => setMode("register")}>Register</button>
  </>;
}

function AuthForm({ mode, guestToken, lobbyName, onSuccess, onCancel }: GuestAccountProps & {
  mode: AuthMode; onCancel(): void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const registering = mode === "register";
  const title = registering ? "Register" : "Log in";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const input = (registering ? registrationSchema : loginSchema).safeParse(fields);
    if (!input.success) {
      setError(input.error.issues[0]?.message ?? "Check your details.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const session = await signIn(mode, input.data, guestToken);
      await onSuccess(session);
    } catch (cause) {
      setError(messageFor(cause));
    } finally {
      setBusy(false);
    }
  }

  const { direction } = useDirection();
  const { t } = useLanguage();
  
  return <form className="lobby-form" method="post" aria-label={title} aria-busy={busy} onSubmit={submit} dir={direction}>
    <h2>{title}</h2>
    {lobbyName && <p>Signing in leaves your guest seat in {lobbyName} and ends any match you’re playing. If you host the lobby, it closes.</p>}
    <label>Email<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
    {registering && <label>Username<input name="username" autoComplete="nickname" required minLength={2} maxLength={20} /></label>}
    <label>{registering ? "Password (at least 15 characters)" : "Password"}
      <input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"}
        required minLength={registering ? 15 : 1} maxLength={128} />
    </label>
    {error && <p className="error" role="alert">{error}</p>}
    <div>
      <button type="submit" disabled={busy}>{title}</button>{" "}
      <button type="button" disabled={busy} onClick={onCancel}>Cancel</button>
    </div>
  </form>;
}
