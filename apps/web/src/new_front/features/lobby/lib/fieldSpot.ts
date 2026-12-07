import {
  FIELD_MAX_X,
  FIELD_MAX_Y,
  FIELD_MIN_X,
  FIELD_MIN_Y,
  MIN_GAP_PX,
  MIN_WALK_S,
  SPOT_ATTEMPTS,
  STROLL_RANGE_X,
  STROLL_RANGE_Y,
  WALK_SPEED_PX_PER_S,
} from "../lobby.constants";
import type { StageSize } from "../../../shared/shared.types";
import type { FieldPoint, WanderContext } from "../lobby.types";

const PERCENT = 100;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function distancePx(a: FieldPoint, b: FieldPoint, stage: StageSize): number {
  const dx = ((a.xPercent - b.xPercent) * stage.width) / PERCENT;
  const dy = ((a.yPercent - b.yPercent) * stage.height) / PERCENT;
  return Math.hypot(dx, dy);
}

// Constant speed: a longer walk simply takes longer.
export function walkDuration(from: FieldPoint, to: FieldPoint, stage: StageSize): number {
  return Math.max(MIN_WALK_S, distancePx(from, to, stage) / WALK_SPEED_PX_PER_S);
}

export function isOnField(point: FieldPoint): boolean {
  return point.xPercent >= FIELD_MIN_X && point.xPercent <= FIELD_MAX_X;
}

function candidate(from: FieldPoint, random: () => number): FieldPoint {
  // From outside the field, any spot is fine; once on it, stay in the neighbourhood.
  if (!isOnField(from)) {
    return {
      xPercent: FIELD_MIN_X + random() * (FIELD_MAX_X - FIELD_MIN_X),
      yPercent: FIELD_MIN_Y + random() * (FIELD_MAX_Y - FIELD_MIN_Y),
    };
  }
  const x = from.xPercent + (random() - 0.5) * STROLL_RANGE_X;
  const y = from.yPercent + (random() - 0.5) * STROLL_RANGE_Y;
  return {
    xPercent: clamp(x, FIELD_MIN_X, FIELD_MAX_X),
    yPercent: clamp(y, FIELD_MIN_Y, FIELD_MAX_Y),
  };
}

// Tries a few random spots and keeps the first one far enough from everybody else.
// If none is, the least crowded of the tries is used.
export function pickSpot(
  from: FieldPoint,
  others: readonly FieldPoint[],
  context: WanderContext,
): FieldPoint {
  let best = from;
  let bestGap = -1;
  for (let attempt = 0; attempt < SPOT_ATTEMPTS; attempt++) {
    const spot = candidate(from, context.random);
    const gaps = others.map(other => distancePx(spot, other, context.stage));
    const gap = Math.min(Infinity, ...gaps);
    if (gap >= MIN_GAP_PX) return spot;
    if (gap > bestGap) {
      best = spot;
      bestGap = gap;
    }
  }
  return best;
}
