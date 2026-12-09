
import { useHref } from "react-router-dom";
import { LanguageSelector } from "./LanguageSelector";
import { useLanguage } from "../../context/LanguageContext";

export function Header() {
  const { t } = useLanguage();
  const gameHref = useHref("/");
  const homeHref = useHref("/Home");
  const leaderboardHref = useHref("/Leaderboard");
  const profileHref = useHref("/Profile");
  return (
    <header className="w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        {/* Logo */}
        <a
          href={gameHref}
          className="text-2xl font-bold text-purple-700"
        >
          Skyjo
        </a>

        {/* Navigation */}
        <nav className="flex flex-wrap items-center gap-5">
          <a
            href={homeHref}
            className="text-gray-700 transition hover:text-purple-700"
          >
            {t("home")}
          </a>
          <a
            href={gameHref}
            className="text-gray-700 transition hover:text-purple-700"
          >
            {t("game")}
          </a>

          <a
            href={leaderboardHref}
            className="text-gray-700 transition hover:text-purple-700"
          >
            {t("board")}
          </a>

          <a
            href={profileHref}
            className="text-gray-700 transition hover:text-purple-700"
          >
            {t("profile")}
          </a>
        </nav>

        {/* Language selector */}
        <LanguageSelector />

      </div>
    </header>
  );
}