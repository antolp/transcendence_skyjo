import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import type { ChooseMode } from "../choose.types";
import { ChoiceButton } from "./ChoiceButton";

type ChooseMenuProps = {
  onPick: (mode: ChooseMode) => void;
  onRename: (() => void) | null;
};

// The two ways into a game. Guests can also go back and change their name.
export function ChooseMenu({ onPick, onRename }: ChooseMenuProps) {
  const { t } = useTranslation();

  return (
    <>
      <div className="nf-choose__choices">
        <div className="nf-pop-in">
          <ChoiceButton
            title={t("hostTitle")}
            hint={t("hostHint")}
            variant="primary"
            onClick={() => onPick("host")}
          />
        </div>
        <div className="nf-pop-in nf-pop-in--late">
          <ChoiceButton
            title={t("joinTitle")}
            hint={t("joinHint")}
            variant="alt"
            onClick={() => onPick("join")}
          />
        </div>
      </div>
      {onRename && (
        <div className="nf-choose__actions">
          <WoodButton variant="alt" onClick={onRename}>{t("changeUsername")}</WoodButton>
        </div>
      )}
    </>
  );
}
