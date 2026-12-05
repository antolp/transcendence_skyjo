const CURVE_POINTS = 64;

// Volume curves for a crossfade that keeps the loudness steady: the two sounds are
// independent noises, so their powers add up (sin² + cos² = 1), not their volumes.
function curve(volume: number, shape: (progress: number) => number): Float32Array {
  const points = new Float32Array(CURVE_POINTS);
  for (let index = 0; index < CURVE_POINTS; index += 1) {
    points[index] = volume * shape(index / (CURVE_POINTS - 1));
  }
  return points;
}

export function fadeInCurve(volume: number): Float32Array {
  return curve(volume, progress => Math.sin((progress * Math.PI) / 2));
}

export function fadeOutCurve(volume: number): Float32Array {
  return curve(volume, progress => Math.cos((progress * Math.PI) / 2));
}
