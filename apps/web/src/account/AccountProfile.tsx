import { useState } from "react";
import type { PlayerProfile } from "@ft/contracts";
import { logout, messageFor, saveAvatar } from "../lobby/api";
import { Avatar, AvatarSelector } from "./Avatar";

export function AccountProfile({ profile, onChange }: {
  profile: PlayerProfile; onChange(): Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function update(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await onChange();
    } catch (cause) {
      setError(messageFor(cause));
    } finally {
      setBusy(false);
    }
  }

  //onChange + nested callbacks allows adding other profile operations pretty easily
  return <div aria-busy={busy}>
    <Avatar id={profile.avatarId} /> <strong>{profile.username}</strong>{" "}
    <button type="button" disabled={busy} onClick={() => void update(logout)}>Log out</button>
    <details>
      <summary>Change avatar</summary>
      <AvatarSelector value={profile.avatarId} disabled={busy} onChange={id => void update(() => saveAvatar(id))} />
    </details>
    {error && <p className="error" role="alert">{error}</p>}
  </div>;
}
