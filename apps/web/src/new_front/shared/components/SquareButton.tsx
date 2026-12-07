import type { IconName } from "../shared.types";
import { Icon } from "./Icon";
import "../styles/buttons.css";

type SquareButtonProps = {
  icon: IconName;
  label: string;
  variant?: "primary" | "alt";
  isDisabled?: boolean;
  onClick: () => void;
};

// Icon-only button: the label is read by screen readers and shown as a tooltip.
export function SquareButton({
  icon,
  label,
  variant = "primary",
  isDisabled = false,
  onClick,
}: SquareButtonProps) {
  return (
    <button
      type="button"
      className={`nf-wood-square nf-wood-square--${variant}`}
      aria-label={label}
      title={label}
      disabled={isDisabled}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  );
}
