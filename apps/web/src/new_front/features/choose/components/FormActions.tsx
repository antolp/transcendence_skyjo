import { SquareButton } from "../../../shared/components/SquareButton";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";

type FormActionsProps = {
  submitLabel: string;
  isSubmitting: boolean;
  onBack: () => void;
};

// Bottom row of a form: go back, or send it.
export function FormActions({ submitLabel, isSubmitting, onBack }: FormActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="nf-choose__actions">
      <SquareButton icon="back" label={t("back")} variant="alt" onClick={onBack} />
      <WoodButton type="submit" size="lg" isDisabled={isSubmitting}>{submitLabel}</WoodButton>
    </div>
  );
}
