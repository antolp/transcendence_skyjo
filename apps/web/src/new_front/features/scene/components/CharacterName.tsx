import { OutlinedText } from "../../../shared/components/OutlinedText";
import { StatusDot } from "../../../shared/components/StatusDot";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import type { CastMember } from "../scene.types";

type CharacterNameProps = {
  member: CastMember;
  isActive: boolean;
  isHostShown: boolean;
};

// The name under a character: who it is, whether it is online, and whether it hosts.
export function CharacterName({ member, isActive, isHostShown }: CharacterNameProps) {
  const { t } = useTranslation();

  const name = member.isMe ? t("youName", { name: member.username }) : member.username;

  return (
    <span className="nf-character__name">
      <StatusDot isOn={member.isConnected} />
      <OutlinedText size={isActive ? "md" : "sm"}>{name}</OutlinedText>
      {isHostShown && <OutlinedText size="sm">{t("hostTag")}</OutlinedText>}
    </span>
  );
}
