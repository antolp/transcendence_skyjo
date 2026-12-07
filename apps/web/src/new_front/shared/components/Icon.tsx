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
  refresh: "M19 12a7 7 0 1 1-2.1-5M19 4v4h-4",
  sound: "M4 9h4l5-4v14l-5-4H4zM16.5 9.5a3.5 3.5 0 0 1 0 5M19 7a7 7 0 0 1 0 10",
  muted: "M4 9h4l5-4v14l-5-4H4zM16 9.5l5 5M21 9.5l-5 5",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  previous: "M14 6l-6 6 6 6",
  next: "M10 6l6 6-6 6",
};

const MIRRORED_ICONS: readonly IconName[] = ["back", "leave", "previous", "next"];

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
