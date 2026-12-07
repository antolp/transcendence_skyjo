import { useState } from "react";
import type { AvatarId } from "@ft/contracts";
import { Avatar } from "../../../shared/components/Avatar";
import { SquareButton } from "../../../shared/components/SquareButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { AVATAR_NAME_KEYS } from "../account.constants";
import { steppedAvatar } from "../lib/avatarSteps";
import "../account.css";

type AvatarPickerProps = {
  value: AvatarId;
  isSaving: boolean;
  onChange: (avatarId: AvatarId) => void;
};

// One portrait between two arrows: the one on screen is the one the player wears.
export function AvatarPicker({ value, isSaving, onChange }: AvatarPickerProps) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState(value);

  // While the choice is being saved it is shown at once; afterwards the server decides.
  const shown = isSaving ? picked : value;

  function handleStep(step: 1 | -1) {
    const next = steppedAvatar(shown, step);
    setPicked(next);
    onChange(next);
  }

  return (
    <div className="nf-picker" role="group" aria-label={t("chooseAvatar")}>
      <SquareButton
        icon="previous"
        label={t("previousAvatar")}
        variant="alt"
        isDisabled={isSaving}
        onClick={() => handleStep(-1)}
      />
      <Avatar avatarId={shown} alt={t(AVATAR_NAME_KEYS[shown])} motion="bob" />
      <SquareButton
        icon="next"
        label={t("nextAvatar")}
        variant="alt"
        isDisabled={isSaving}
        onClick={() => handleStep(1)}
      />
    </div>
  );
}
