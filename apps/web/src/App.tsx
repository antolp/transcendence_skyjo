import { useSession, type BrowserSession } from "./account/useSession";
import { BrowserRouter, Link, Navigate, Route, Routes, useParams } from "react-router-dom";
import { lobbyCodeSchema } from "@ft/contracts";
import { Home } from "./lobby/Home";
import { LobbyPage } from "./lobby/LobbyPage";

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
  return <>
    {browser.error && <p className="error" role="alert">{browser.error} <button onClick={browser.refresh}>Retry connection</button></p>}
    <Routes>
      <Route path="/" element={<Home browser={browser} />} />
      <Route path="/lobby/:code" element={<LobbyRoute browser={browser} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </>;
}

export function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>;
}
