import { SelectField } from "../../../shared/components/SelectField";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useTheme } from "../../../shared/lib/theme";

export function ThemeChoice() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();

  return (
    <SelectField
      label={t("theme")}
      value={theme}
      onChange={setTheme}
      options={[
        { value: "green", label: t("themeGreen" ) },
        { value: "ocean", label: t("themeOcean" ) },
        { value: "autumn", label: t("themeAutumn") },
      ]}
    />
  );
}