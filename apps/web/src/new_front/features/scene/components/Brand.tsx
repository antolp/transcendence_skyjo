import titleImage from "../../../assets/ui/title.svg";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { useStage } from "../../../shared/hooks/useStage";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { cssVars } from "../../../shared/lib/cssVars";
import { brandVars } from "../lib/brandVars";

type BrandProps = {
  isCentered: boolean;
  label: string | null;
};

// The game logo: big in the middle on the first screen, then small in the corner.
export function Brand({ isCentered, label }: BrandProps) {
  const { t } = useTranslation();
  const stage = useStage();

  return (
    <header className="nf-brand" style={cssVars(brandVars(stage, isCentered))}>
      <h1 className="nf-brand__title">
        <img src={titleImage} alt={t("brandAlt")} />
      </h1>
      {label && (
        <div className={`nf-brand__label nf-fade-in ${isCentered ? "nf-brand__label--corner" : ""}`}>
          <OutlinedText size="md">{label}</OutlinedText>
        </div>
      )}
    </header>
  );
}
