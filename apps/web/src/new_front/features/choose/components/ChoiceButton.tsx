import { WoodButton } from "../../../shared/components/WoodButton";

type ChoiceButtonProps = {
  title: string;
  hint: string;
  variant: "primary" | "alt";
  onClick: () => void;
};

// A big two-line button: what it does, and a short explanation.
export function ChoiceButton({ title, hint, variant, onClick }: ChoiceButtonProps) {
  return (
    <WoodButton variant={variant} onClick={onClick}>
      <span className="nf-choice">
        <span className="nf-choice__title">{title}</span>
        <span className="nf-choice__hint">{hint}</span>
      </span>
    </WoodButton>
  );
}
