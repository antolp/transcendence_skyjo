
import { useLanguage } from "../../context/LanguageContext";

export function Footer() 
{
  const { t } = useLanguage();
  return (
    <footer className="mt-auto w-full border-t border-gray-200 bg-gray-50">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row">

        {/* Copyright */}
        <p className="text-sm text-gray-500">
          © 2026 Skyjo. {t("rights")}
        </p>

        {/* Legal links */}
        <nav className="flex flex-wrap justify-center gap-5">
          <a
            href="/About"
            className="text-sm text-gray-600 hover:text-purple-700 hover:underline"
          >
            {t("about")}
          </a>

          <a
            href="/PrivacyPolicy"
            className="text-sm text-gray-600 hover:text-purple-700 hover:underline"
          >
            {t("privacy")}
          </a>

          <a
            href="/TermsOfUse"
            className="text-sm text-gray-600 hover:text-purple-700 hover:underline"
          >
            {t("terms")}
          </a>
        </nav>

      </div>
    </footer>
  );
}
