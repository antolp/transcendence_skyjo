import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, matchPath, Navigate, Route, Routes, useParams } from "react-router-dom";
import { lobbyCodeSchema } from "@ft/contracts";
import { App as OldFront } from "./App";
import "./style.css";
import { LanguageProvider } from "./context/LanguageContext";
import { About } from "./front/pages/About";
import { Home } from "./front/pages/Home";
import { Leaderboard } from "./front/pages/Leaderboard";
import { PrivacyPolicy } from "./front/pages/PrivacyPolicy";
import { Profile } from "./front/pages/Profile";
import { TermsOfUse } from "./front/pages/TermsOfUse";
import { App as NewFront } from "./new_front";

const oldFront = import.meta.env.VITE_ENABLE_OLDFRONT === "1"
  && !!matchPath({ path: "/oldfront/*", caseSensitive: true }, window.location.pathname);

//ugly
function NotFound() {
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
    <LanguageProvider>
      <BrowserRouter basename={oldFront ? "/oldfront" : "/"}>
        <Routes>
          <Route index element={<GameRoute />} />
          <Route path="lobby/:code" element={<GameRoute />} />
          {!oldFront && <>
            <Route path="lobby" element={<GameRoute />} />
            <Route caseSensitive path="Home" element={<Home />} />
            <Route caseSensitive path="About" element={<About />} />
            <Route caseSensitive path="PrivacyPolicy" element={<PrivacyPolicy />} />
            <Route caseSensitive path="TermsOfUse" element={<TermsOfUse />} />
            <Route caseSensitive path="Profile" element={<Profile />} />
            <Route caseSensitive path="Leaderboard" element={<Leaderboard />} />
            <Route caseSensitive path="leaderboard" element={<Leaderboard />} />
          </>}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>,
);
