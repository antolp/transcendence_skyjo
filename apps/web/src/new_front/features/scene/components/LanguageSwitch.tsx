import type { ChangeEvent } from "react";
import { useDirection, useLanguage, type Direction, type Language } from "../../../server";
import { useTranslation } from "../../../shared/hooks/useTranslation";

type LanguageOption = { code: Language; name: string; direction: Direction };

// Each name is written in its own language so its speakers can find it.
const LANGUAGES: readonly LanguageOption[] = [
  { code: "en", name: "English", direction: "ltr" },
  { code: "fr", name: "Français", direction: "ltr" },
  { code: "ar", name: "العربية", direction: "rtl" },
];

// Changes the language of the whole site, through the old front's provider.
export function LanguageSwitch() {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { setDirection } = useDirection();

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const next = LANGUAGES.find(option => option.code === event.target.value);
    if (!next) return;
    setLanguage(next.code);
    setDirection(next.direction);
  }

  return (
    <select
      className="nf-site-bar__select"
      aria-label={t("language")}
      value={language}
      onChange={handleChange}
    >
      {LANGUAGES.map(option => (
        <option key={option.code} value={option.code}>{option.name}</option>
      ))}
    </select>
  );
}
