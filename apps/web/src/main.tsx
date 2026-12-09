import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, matchPath, Navigate, Route, Routes, useParams } from "react-router-dom";
import { lobbyCodeSchema } from "@ft/contracts";
import { App as OldFront } from "./App";
import "./style.css";
import { LanguageProvider } from "./context/LanguageContext";
import { Home } from "./front/pages/Home";
import { Leaderboard } from "./front/pages/Leaderboard";
import { Profile } from "./front/pages/Profile";
import { App as NewFront, InfoPage, NotFoundPage } from "./new_front";
import { ThemeProvider } from "./new_front/shared/lib/theme";

const oldFront = import.meta.env.VITE_ENABLE_OLDFRONT === "1"
  && !!matchPath({ path: "/oldfront/*", caseSensitive: true }, window.location.pathname);

function NotFound() {
  if (!oldFront) return <NotFoundPage />;
  return <main className="page"><h1>Page not found</h1><Link to="/">Back to lobbies</Link></main>;
}

function GameRoute() {
  const { code } = useParams();
  if (code !== undefined) {
    const parsed = lobbyCodeSchema.safeParse(code);
    if (!parsed.success) return <NotFound />;
    if (parsed.data !== code) return <Navigate to={`/lobby/${parsed.data}`} replace />;
  }
  return oldFront ? <OldFront code={code} /> : <NewFront />;
}

const element = document.getElementById("root");
if (!element) throw new Error("Missing React mount element #root");

createRoot(element).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter basename={oldFront ? "/oldfront" : "/"}>
          <Routes>
            <Route index element={<GameRoute />} />
            <Route path="lobby/:code" element={<GameRoute />} />
            {oldFront ? <>
              <Route caseSensitive path="Home" element={<Home />} />
              <Route caseSensitive path="home" element={<Home />} />
              <Route caseSensitive path="Leaderboard" element={<Leaderboard />} />
              <Route caseSensitive path="leaderboard" element={<Leaderboard />} />
              <Route caseSensitive path="Profile" element={<Profile />} />
            </> : <>
              <Route path="lobby" element={<GameRoute />} />
              <Route caseSensitive path="About" element={<InfoPage page="about" />} />
              <Route caseSensitive path="PrivacyPolicy" element={<InfoPage page="privacy" />} />
              <Route caseSensitive path="TermsOfUse" element={<InfoPage page="terms" />} />
            </>}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>,
);
