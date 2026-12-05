const SEMITONES_PER_OCTAVE = 12;

// Playback speed that shifts a sound by `semitones` (negative = lower): one octave up is
// twice as fast.
export function pitchToRate(semitones: number): number {
  return 2 ** (semitones / SEMITONES_PER_OCTAVE);
}

// A random playback speed within `spread` semitones above or below the original pitch.
// Used so that a sound heard often never sounds twice the same.
export function randomPitchRate(spread: number): number {
  return pitchToRate((Math.random() * 2 - 1) * spread);
}
