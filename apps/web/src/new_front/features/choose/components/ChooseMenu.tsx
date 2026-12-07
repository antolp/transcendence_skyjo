import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import type { ChooseMode } from "../choose.types";

type ChooseMenuProps = {
  onPick: (mode: ChooseMode) => void;
  onHome: () => void;
};

// The two ways into a game, and the way back to the first screen.
export function ChooseMenu({ onPick, onHome }: ChooseMenuProps) {
  const { t } = useTranslation();

  return (
    <>
      <div className="nf-choose__choices">
        <div className="nf-pop-in">
          <WoodButton size="lg" onClick={() => onPick("host")}>{t("hostTitle")}</WoodButton>
        </div>
        <div className="nf-pop-in nf-pop-in--late">
          <WoodButton variant="alt" size="lg" onClick={() => onPick("join")}>
            {t("joinTitle")}
          </WoodButton>
        </div>
      </div>
      <div className="nf-choose__actions">
        <WoodButton variant="alt" onClick={onHome}>{t("backHome")}</WoodButton>
      </div>
    </>
  );
}
