import type { ChangeEvent } from "react";
import "../styles/forms.css";

export type SelectOption<Value extends string> = {
  value: Value;
  label: string;
};

type SelectFieldProps<Value extends string> = {
  // Read by screen readers only: each option says what it sets.
  label: string;
  value: Value;
  options: readonly SelectOption<Value>[];
  onChange: (value: Value) => void;
};

// A compact list of choices, drawn like a text field.
export function SelectField<Value extends string>({
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<Value>) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const picked = options.find(option => option.value === event.target.value);
    if (picked) onChange(picked.value);
  }

  return (
    <select className="nf-field__input" aria-label={label} value={value} onChange={handleChange}>
      {options.map(option => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  );
}
