import { useId, type ChangeEvent } from "react";
import { Notice } from "./Notice";
import { OutlinedText } from "./OutlinedText";
import "../styles/forms.css";

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  placeholder?: string;
  kind?: "text" | "email" | "search";
  isSecret?: boolean;
  // A compact field keeps its label for screen readers only: the placeholder must say it.
  isLabelHidden?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;
};

export function TextField({
  label,
  value,
  onChange,
  error,
  placeholder,
  kind = "text",
  isSecret = false,
  isLabelHidden = false,
  autoComplete = "off",
  autoFocus,
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <div className="nf-field">
      {!isLabelHidden && (
        <label htmlFor={id}>
          <OutlinedText size="md">{label}</OutlinedText>
        </label>
      )}
      <input
        id={id}
        className="nf-field__input"
        type={isSecret ? "password" : kind}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        aria-label={isLabelHidden ? label : undefined}
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={handleChange}
      />
      {error && <Notice id={errorId} tone="error">{error}</Notice>}
    </div>
  );
}
