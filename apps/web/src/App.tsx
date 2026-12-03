import { useSession, type BrowserSession } from "./account/useSession";
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { lobbyCodeSchema, type SessionInfo } from "@ft/contracts";
import { GuestAccount } from "./account/AuthForm";
import { AccountProfile } from "./account/AccountProfile";
import { Home } from "./lobby/Home";
import { LobbyPage } from "./lobby/LobbyPage";
import { Header } from "./front/components/Header";
import { Footer } from "./front/components/Footer";
import { useLanguage, useDirection} from "./context/LanguageContext";
import { Leaderboard } from "./front/pages/Leaderboard";
import "./front/about.css";

function NotFound() {
  return <main className="page"><h1>Page not found</h1><Link to="/">Back to lobbies</Link></main>;
}

function LobbyRoute({ browser }: { browser: BrowserSession }) {
  const { code } = useParams();
  const parsed = lobbyCodeSchema.safeParse(code);
  if (!parsed.success) return <NotFound />;
  if (parsed.data !== code) return <Navigate to={`/lobby/${parsed.data}`} replace />;
  // Give every invitation its own component lifetime, requests and socket.
  return <LobbyPage key={code} code={code} browser={browser} />;
}
//AppRoutes defines the available pages and shares the current browser session with the components that need it
function AppRoutes() {
  const browser = useSession();
  const { session } = browser;
  const navigate = useNavigate();
  const { direction } = useDirection();
  const { t } = useLanguage();
  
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

    <Routes>
      <Route path="/" element={<Home browser={browser} />} />
      <Route path="/lobby/:code" element={<LobbyRoute browser={browser} />} />
      <Route path="*" element={<NotFound />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
    </Routes>
     </main>

      <Footer />
    </div>
    );
}

export function App() 
{
  return (
  <BrowserRouter>
  <AppRoutes />
  </BrowserRouter>
  );
}
