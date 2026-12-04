import "./style.css";
import "../about.css";

import { useLanguage, useDirection } from "../../context/LanguageContext";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useEffect, useState } from "react";
import { Avatar } from "../../account/Avatar";
import type { LeaderboardEntry } from "@ft/contracts";
import { fetchLeaderboard, messageFor } from "../../lobby/api";

export function Leaderboard() {
  const { t } = useLanguage();
  const { direction } = useDirection();
  const [players, setPlayers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetchLeaderboard(controller.signal)
      .then(setPlayers)
      .catch(error => {
        if (!controller.signal.aborted) {
          setError(messageFor(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted)
          setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <div>
      <Header />
      <div className="about-page">
        <main dir={direction}>
          <section className="about-hero">
            <div className="hero-content privacy-policy">
              <h1>{t("board")}</h1>
              {loading && <p>Loading leaderboard...</p>}
              {error && <p role="alert">{error}</p>}
              {!loading && !error && players.length === 0 && <p>No players yet.</p>}
              {!loading && !error && players.length > 0 && (
                <table>
                  <thead>
                    <tr><th>Rank</th><th>Player</th><th>XP</th></tr>
                  </thead>
                  <tbody>
                    {players.map(player => (
                      <tr key={player.username}>
                        <td>{player.rank}</td>
                        <td><Avatar id={player.avatarId} size={36} /><bdi>{player.username}</bdi></td>
                        <td>{player.xp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </main>
      </div>
      <Footer />
    </div>
  );
}
