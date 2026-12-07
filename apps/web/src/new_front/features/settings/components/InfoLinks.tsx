import { useTranslation } from "../../../shared/hooks/useTranslation";
import { ABOUT_PATH, PRIVACY_PATH, TERMS_PATH } from "../../info";
import "../../../shared/styles/buttons.css";

// The pages to read. They open a new tab so a running game is never left by accident.
export function InfoLinks() {
  const { t } = useTranslation();
  const links = [
    { path: ABOUT_PATH, label: t("about") },
    { path: PRIVACY_PATH, label: t("privacy") },
    { path: TERMS_PATH, label: t("terms") },
  ];

  return (
    <nav className="nf-settings__links" aria-label={t("legalLinks")}>
      {links.map(link => (
        <a
          key={link.path}
          className="nf-wood nf-wood--alt nf-wood--md nf-settings__link"
          href={link.path}
          target="_blank"
          rel="noreferrer"
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}
