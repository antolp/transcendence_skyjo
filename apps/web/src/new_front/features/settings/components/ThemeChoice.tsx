import { Notice } from "../../../shared/components/Notice";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { useTranslation } from "../../../shared/hooks/useTranslation";

// Where the player will pick the dark theme. It is not drawn yet, so the box stays off
// and says why.
export function ThemeChoice() {
  const { t } = useTranslation();

  return (
    <>
      <label className="nf-check">
        <input type="checkbox" checked={false} disabled readOnly />
        <OutlinedText size="md">{t("darkTheme")}</OutlinedText>
      </label>
      <Notice tone="info">{t("themeUnavailable")}</Notice>
    </>
  );
}
