import { useState } from "react";
import type { PlayerProfile } from "@ft/contracts";
import { logout, messageFor, saveAvatar } from "../lobby/api";
import { Avatar, AvatarSelector } from "./Avatar";

export function AccountProfile({ profile, onChange }: {
  profile: PlayerProfile; 
  onChange(): Promise<void>;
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
  return (
    <div className="space-y-8" aria-busy={busy}>

      {/* Change avatar */}
      <section className="border-t border-amber-100 pt-6">
        <h3 className="mb-4 text-lg font-bold text-grey-800">
          Change avatar
        </h3>

        <AvatarSelector
          value={profile.avatarId}
          disabled={busy}
          onChange={id => void update(() => saveAvatar(id))}
        />
      </section>

      {/* Log out */}
      <section className="border-t border-amber-100 pt-6">
        <h3 className="mb-3 text-lg font-bold text-grey-800">
          Account settings
        </h3>

        <button
          type="button"
          disabled={busy}
          onClick={() => void update(logout)}
          className="rounded-full bg-red-50 px-6 py-3 font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
        >
          {busy ? "Please wait..." : "Log out"}
        </button>
      </section>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

    </div>
  );
}