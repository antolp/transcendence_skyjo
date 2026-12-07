import { useSession } from "./account/useSession";
import { useNavigate } from "react-router-dom";
import type { SessionInfo } from "@ft/contracts";
import { GuestAccount } from "./account/AuthForm";
import { AccountProfile } from "./account/AccountProfile";
import { Home } from "./lobby/Home";
import { LobbyPage } from "./lobby/LobbyPage";
import { Header } from "./front/components/Header";
import { Footer } from "./front/components/Footer";
import { useDirection } from "./context/LanguageContext";
import "./front/about.css";

export function App({ code }: { code: string | undefined }) {
  const browser = useSession();
  const { session } = browser;
  const navigate = useNavigate();
  const { direction } = useDirection();

  async function signedIn(account: SessionInfo) {
    await browser.changed();
    if (account.membership) void navigate(`/lobby/${account.membership.code}`, { replace: true });
  }

  return (
    <div className="app-layout">
      <Header />
      {session && (<header className="page" aria-label="Player account" dir={direction}>
      {session.kind === "account"
        ? <AccountProfile profile={session.profile} onChange={browser.changed} />
        : session.guestToken && <GuestAccount guestToken={session.guestToken} lobbyName={session.membership?.name} onSuccess={signedIn} />}
    </header>)}

      {browser.error && (<p className="error" role="alert">{browser.error} <button onClick={browser.refresh}>Retry connection</button></p>)}
      <main className="app-content" dir={direction}>
        {code
          ? <LobbyPage key={code} code={code} browser={browser} />
          : <Home browser={browser} />}
      </main>

      <Footer />
    </div>
  );
}
