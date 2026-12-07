import { useDirection, useLanguage, type Language } from "../../../server";
import { SelectField } from "../../../shared/components/SelectField";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { LANGUAGE_DIRECTIONS, LANGUAGE_OPTIONS } from "../settings.constants";

// Changes the language of the whole site, through the old front's provider.
export function LanguageSelect() {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { setDirection } = useDirection();

  function handleChange(next: Language) {
    setLanguage(next);
    setDirection(LANGUAGE_DIRECTIONS[next]);
  }

  return (
    <SelectField
      label={t("language")}
      value={language}
      options={LANGUAGE_OPTIONS}
      onChange={handleChange}
    />
  );
}
