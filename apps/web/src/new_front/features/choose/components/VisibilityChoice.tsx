import { OutlinedText } from "../../../shared/components/OutlinedText";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import type { TranslationKey } from "../../../shared/i18n/translations";
import type { Visibility } from "../choose.types";

type VisibilityChoiceProps = {
  value: Visibility;
  onChange: (visibility: Visibility) => void;
};

const OPTIONS: readonly { visibility: Visibility; labelKey: TranslationKey }[] = [
  { visibility: "public", labelKey: "visibilityPublic" },
  { visibility: "private", labelKey: "visibilityPrivate" },
];

// Public lobbies are listed for everyone; private ones ask for a password.
export function VisibilityChoice({ value, onChange }: VisibilityChoiceProps) {
  const { t } = useTranslation();

  return (
    <fieldset className="nf-choose__fieldset">
      <legend><OutlinedText size="md">{t("visibilityLabel")}</OutlinedText></legend>
      {OPTIONS.map(option => (
        <label key={option.visibility} className="nf-choose__radio">
          <input
            type="radio"
            name="visibility"
            checked={value === option.visibility}
            onChange={() => onChange(option.visibility)}
          />
          <OutlinedText size="md">{t(option.labelKey)}</OutlinedText>
        </label>
      ))}
    </fieldset>
  );
}
