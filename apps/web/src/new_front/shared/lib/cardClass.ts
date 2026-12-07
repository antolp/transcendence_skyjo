import type { CardFace } from "../shared.types";

// Negative values cannot be written in a class name: -2 becomes "m2".
export function cardClass(face: CardFace): string {
  if (face.kind !== "revealed") return `nf-card--${face.kind}`;
  const suffix = face.value < 0 ? `m${-face.value}` : String(face.value);
  return `nf-card--value-${suffix}`;
}
