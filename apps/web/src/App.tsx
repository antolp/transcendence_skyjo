import { useGuest, type GuestSession } from "./lobby/useGuest";
import { BrowserRouter, Link, Navigate, Route, Routes, useParams } from "react-router-dom";
import { lobbyCodeSchema } from "@ft/contracts";
import { Home } from "./lobby/Home";
import { LobbyPage } from "./lobby/LobbyPage";

function NotFound() {
  return <main className="page"><h1>Page not found</h1><Link to="/">Back to lobbies</Link></main>;
}

function LobbyRoute({ guest }: { guest: GuestSession }) {
  const { code } = useParams();
  const parsed = lobbyCodeSchema.safeParse(code);
  if (!parsed.success) return <NotFound />;
  if (parsed.data !== code) return <Navigate to={`/lobby/${parsed.data}`} replace />;
  // Give every invitation its own component lifetime, requests and socket.
  return <LobbyPage key={code} code={code} guest={guest} />;
}
//AppRoutes defines the available pages and shares the current guest session with the components that need it
function AppRoutes() {
  const guest = useGuest();
  return <>
    {guest.error && <p className="error" role="alert">{guest.error} <button onClick={guest.refresh}>Retry connection</button></p>}
    <Routes>
      <Route path="/" element={<Home guest={guest} />} />
      <Route path="/lobby/:code" element={<LobbyRoute guest={guest} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </>;
}

export function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>;
}
