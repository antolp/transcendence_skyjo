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
  isSecret?: boolean;
};

export function TextField({
  label,
  value,
  onChange,
  error,
  placeholder,
  isSecret = false,
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <div className="nf-field">
      <label htmlFor={id}>
        <OutlinedText size="md">{label}</OutlinedText>
      </label>
      <input
        id={id}
        className="nf-field__input"
        type={isSecret ? "password" : "text"}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={handleChange}
      />
      {error && <Notice id={errorId} tone="error">{error}</Notice>}
    </div>
  );
}
