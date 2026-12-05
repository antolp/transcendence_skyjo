import { useId, type ChangeEvent } from "react";
import { OutlinedText } from "../../../shared/components/OutlinedText";

type VolumeSliderProps = {
  label: string;
  // 0 to 1.
  value: number;
  onChange: (value: number) => void;
};

// A labelled volume slider, from 0 to 100 %.
export function VolumeSlider({ label, value, onChange }: VolumeSliderProps) {
  const id = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(Number(event.target.value) / 100);
  }

  return (
    <div className="nf-volume">
      <label htmlFor={id}>
        <OutlinedText size="sm">{label}</OutlinedText>
      </label>
      <input
        id={id}
        className="nf-volume__input"
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(value * 100)}
        onChange={handleChange}
      />
    </div>
  );
}
