import { Popup } from "../../../shared/components/Popup";
import { PopupSection } from "../../../shared/components/PopupSection";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { SoundSettings } from "../../audio";
import { InfoLinks } from "./InfoLinks";
import { LanguageSelect } from "./LanguageSelect";
import { ThemeChoice } from "./ThemeChoice";
import "../settings.css";

type SettingsPopupProps = {
  onClose: () => void;
};

// Everything the player sets for themself, whatever the screen: sound, language, theme,
// and the pages to read.
export function SettingsPopup({ onClose }: SettingsPopupProps) {
  const { t } = useTranslation();

  return (
    <Popup title={t("settings")} onClose={onClose}>
      <PopupSection title={t("soundSettings")}>
        <SoundSettings />
      </PopupSection>
      <PopupSection title={t("language")}>
        <LanguageSelect />
      </PopupSection>
      <PopupSection title={t("theme")}>
        <ThemeChoice />
      </PopupSection>
      <PopupSection title={t("legalLinks")}>
        <InfoLinks />
      </PopupSection>
    </Popup>
  );
}
