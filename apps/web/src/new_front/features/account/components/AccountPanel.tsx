import type { PlayerProfile } from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { errorKey } from "../../../shared/lib/errorKey";
import { useProfile } from "../hooks/useProfile";
import { AvatarPicker } from "./AvatarPicker";
import "../account.css";

type AccountPanelProps = {
  profile: PlayerProfile;
  onPlay: () => void;
  onChange: () => Promise<void>;
};

// The first screen of a signed-in player: their portrait to pick, who they are, play or log out.
export function AccountPanel({ profile, onPlay, onChange }: AccountPanelProps) {
  const { t } = useTranslation();
  const account = useProfile(onChange);

  return (
    <div className="nf-account">
      <AvatarPicker
        value={profile.avatarId}
        isSaving={account.isBusy}
        onChange={account.chooseAvatar}
      />
      <OutlinedText size="lg" as="h2">{t("signedInAs", { name: profile.username })}</OutlinedText>
      {account.errorCode && <Notice tone="error">{t(errorKey(account.errorCode))}</Notice>}
      <div className="nf-account__actions">
        <WoodButton variant="alt" isDisabled={account.isBusy} onClick={account.logOut}>
          {t("logOut")}
        </WoodButton>
        <WoodButton size="lg" onClick={onPlay}>{t("play")}</WoodButton>
      </div>
    </div>
  );
}
