import type { AuthMode } from "../../../server";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import "../account.css";

type AuthCornerProps = {
  onPick: (mode: AuthMode) => void;
};

// The two ways out of guest play, in the top corner above the sound controls.
export function AuthCorner({ onPick }: AuthCornerProps) {
  const { t } = useTranslation();

  return (
    <div className="nf-account__corner">
      <WoodButton variant="alt" onClick={() => onPick("login")}>{t("logIn")}</WoodButton>
      <WoodButton variant="alt" onClick={() => onPick("register")}>{t("register")}</WoodButton>
    </div>
  );
}
