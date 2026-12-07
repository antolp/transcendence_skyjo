import {
  ENTRY_FIRST_Y,
  ENTRY_LEFT_X,
  ENTRY_RIGHT_X,
  ENTRY_STEP_Y,
  FIELD_CENTER_X,
  FIELD_MAX_Y,
  FIELD_MIN_Y,
  FOCUS_ENTRY_Y,
  PAUSE_MIN_MS,
  PAUSE_RANGE_MS,
} from "../lobby.constants";
import type { FieldSpot, FieldSpots, WanderContext } from "../lobby.types";
import { pickSpot, walkDuration } from "./fieldSpot";

const MS_PER_S = 1000;

// The viewer starts in the middle, where the previous screen left them. Others walk in.
function entrySpot(id: string, index: number, context: WanderContext): FieldSpot {
  if (id === context.focusId) {
    const nextMoveAtMs = context.nowMs + PAUSE_MIN_MS;
    return { xPercent: FIELD_CENTER_X, yPercent: FOCUS_ENTRY_Y, durationS: 0, nextMoveAtMs };
  }
  const span = FIELD_MAX_Y - FIELD_MIN_Y;
  return {
    xPercent: index % 2 === 0 ? ENTRY_LEFT_X : ENTRY_RIGHT_X,
    yPercent: ENTRY_FIRST_Y + ((index * ENTRY_STEP_Y) % span),
    durationS: 0,
    nextMoveAtMs: context.nowMs,
  };
}

function nextSpot(
  current: FieldSpot,
  others: readonly FieldSpot[],
  context: WanderContext,
): FieldSpot {
  const target = pickSpot(current, others, context);
  const durationS = walkDuration(current, target, context.stage);
  const pauseMs = PAUSE_MIN_MS + context.random() * PAUSE_RANGE_MS;
  return { ...target, durationS, nextMoveAtMs: context.nowMs + durationS * MS_PER_S + pauseMs };
}

function othersOf(id: string, ids: readonly string[], spots: FieldSpots): FieldSpot[] {
  return ids.flatMap(otherId => {
    const spot = spots[otherId];
    return spot && otherId !== id ? [spot] : [];
  });
}

// One step of the stroll: newcomers get an entry spot, and whoever has finished
// their pause gets a new target. Returns the same object when nothing changed.
export function advanceWander(
  spots: FieldSpots,
  ids: readonly string[],
  context: WanderContext,
): FieldSpots {
  const next: Record<string, FieldSpot> = {};
  let hasChanged = Object.keys(spots).length !== ids.length;
  ids.forEach((id, index) => {
    const current = spots[id];
    if (!current) {
      next[id] = entrySpot(id, index, context);
      hasChanged = true;
    } else if (current.nextMoveAtMs <= context.nowMs) {
      next[id] = nextSpot(current, othersOf(id, ids, { ...spots, ...next }), context);
      hasChanged = true;
    } else {
      next[id] = current;
    }
  });
  return hasChanged ? next : spots;
}
