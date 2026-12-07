import { Notice } from "../../../shared/components/Notice";
import { PopupSection } from "../../../shared/components/PopupSection";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";

// Where the host will add computer players. The server cannot seat a bot yet, so the
// button stays off and says why.
export function BotsSection() {
  const { t } = useTranslation();

  return (
    <PopupSection title={t("botsTitle")}>
      <WoodButton variant="alt" isDisabled>{t("addBot")}</WoodButton>
      <Notice tone="info">{t("botsUnavailable")}</Notice>
    </PopupSection>
  );
}
