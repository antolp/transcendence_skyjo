import type { ReactNode } from "react";
import "../styles/buttons.css";

type WoodButtonProps = {
  variant?: "primary" | "alt";
  size?: "md" | "lg";
  type?: "button" | "submit";
  isDisabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
};

export function WoodButton({
  variant = "primary",
  size = "md",
  type = "button",
  isDisabled = false,
  onClick,
  children,
}: WoodButtonProps) {
  return (
    <button
      type={type}
      className={`nf-wood nf-wood--${variant} nf-wood--${size}`}
      disabled={isDisabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
