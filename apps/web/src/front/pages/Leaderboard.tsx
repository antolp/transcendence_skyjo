import "./style.css";
import "../about.css";

import { useLanguage, useDirection } from "../../context/LanguageContext";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useEffect, useState } from "react";
import { Avatar } from "../../account/Avatar";
import { fetchLeaderboard, type LeaderboardEntry } from "../../lobby/api";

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
          setError(error instanceof Error ? error.message : "Something went wrong");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted)
          setLoading(false);
      });

    return () => controller.abort();
  }, []);

    return (
        <div className="about-page">
            <Header />
    <main dir={direction}>
    <section className="about-hero">
    <div className="hero-content privacy-policy">

      <h1>{t("board")}</h1>
      <br />

      {loading && <p>Loading leaderboard...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && players.length === 0 && (
        <p>No players yet.</p>
      )}

      {!loading && !error && players.length > 0 && (

    <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>XP</th>
            </tr>
          </thead>

          <tbody>
            {players.map(player => (
              <tr key={player.username}>
                <td>{player.rank}</td>
                <td>
                  <Avatar id={player.avatarId} size={36} />
                  {player.username}
                </td>
                <td>{player.xp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      </div>
      </section>
    </main>
            <Footer />
        </div>
    );
}

