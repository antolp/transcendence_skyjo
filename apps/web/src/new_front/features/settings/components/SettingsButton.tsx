import { useState } from "react";
import { SquareButton } from "../../../shared/components/SquareButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { SettingsPopup } from "./SettingsPopup";

// Opens the player's settings. It stands on every screen, always at the same place.
export function SettingsButton() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <SquareButton
        icon="sliders"
        label={t("settings")}
        variant="alt"
        onClick={() => setIsOpen(true)}
      />
      {isOpen && <SettingsPopup onClose={() => setIsOpen(false)} />}
    </>
  );
}
