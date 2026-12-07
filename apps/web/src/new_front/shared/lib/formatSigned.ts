// Round scores can be negative: a gain is written with an explicit "+".
export function formatSigned(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}
