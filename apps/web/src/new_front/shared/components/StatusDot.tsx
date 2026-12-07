import "../styles/forms.css";

type StatusDotProps = {
  isOn: boolean;
};

// Always shown next to a text that says the same thing: never colour alone.
export function StatusDot({ isOn }: StatusDotProps) {
  return <span className={`nf-status-dot ${isOn ? "nf-status-dot--on" : ""}`} aria-hidden="true" />;
}
