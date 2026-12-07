import type { IconName } from "../shared.types";
import "../styles/buttons.css";

type IconProps = {
  name: IconName;
};

const ICON_PATHS: Readonly<Record<IconName, string>> = {
  close: "M6 6l12 12M18 6L6 18",
  back: "M10 6l-6 6 6 6M4 12h16",
  copy: "M9 9h11v11H9zM5 15V4h11",
  leave: "M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9",
  warning: "M12 4l9 16H3zM12 10v4M12 17.5v.5",
  refresh: "M19 12a7 7 0 1 1-2.1-5M19 4v4h-4",
};

const MIRRORED_ICONS: readonly IconName[] = ["back", "leave"];

// Decorative only: the button or text around it carries the label.
export function Icon({ name }: IconProps) {
  const mirrorClass = MIRRORED_ICONS.includes(name) ? "nf-icon--mirrored" : "";

  return (
    <svg
      className={`nf-icon ${mirrorClass}`}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
