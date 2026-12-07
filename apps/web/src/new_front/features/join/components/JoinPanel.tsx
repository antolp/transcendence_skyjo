import { useState } from "react";
import { DEFAULT_AVATAR } from "@ft/contracts";
import type { AuthMode, PlayerSession } from "../../../server";
import { Avatar } from "../../../shared/components/Avatar";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { AccountPanel, AuthCorner, AuthForm } from "../../account";
import { GuestNameForm } from "./GuestNameForm";
import "../join.css";

type JoinPanelProps = {
  session: PlayerSession;
  guestName: string;
  onGuestName: (username: string) => void;
  onPlay: () => void;
  onSessionChange: () => Promise<void>;
};

// First screen. A guest picks a name, or logs in or registers; an account sees its profile.
export function JoinPanel({
  session,
  guestName,
  onGuestName,
  onPlay,
  onSessionChange,
}: JoinPanelProps) {
  const { t } = useTranslation();
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);

  // Once signed in the form is over: logging out later must show the guest screen again.
  async function handleSignedIn() {
    await onSessionChange();
    setAuthMode(null);
  }

  if (session.kind === "account") {
    return (
      <div className="nf-join">
        <AccountPanel profile={session.profile} onPlay={onPlay} onChange={onSessionChange} />
      </div>
    );
  }

  // Signing in turns this guest into an account: without a guest token it cannot.
  const corner = session.guestToken && <AuthCorner onPick={setAuthMode} />;

  if (authMode) {
    return (
      <>
        {corner}
        <div className="nf-join">
          <AuthForm
            key={authMode}
            mode={authMode}
            guestToken={session.guestToken}
            onSignedIn={handleSignedIn}
            onBack={() => setAuthMode(null)}
          />
        </div>
      </>
    );
  }

  return (
    <>
      {corner}
      <div className="nf-join">
        {/* A guest always wears the default head: only an account can pick another. */}
        <div className="nf-join__head">
          <Avatar avatarId={DEFAULT_AVATAR} alt="" motion="bob" />
        </div>
        <GuestNameForm initialName={guestName} onSubmit={onGuestName} />
        <OutlinedText size="sm" as="p">{t("guestNotice")}</OutlinedText>
      </div>
    </>
  );
}
