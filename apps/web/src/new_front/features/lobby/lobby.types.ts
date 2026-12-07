import type { StageSize } from "../../shared/shared.types";

export type FieldPoint = { xPercent: number; yPercent: number };

// Where a character is walking to, how long the walk lasts, and when the next one starts.
export type FieldSpot = FieldPoint & { durationS: number; nextMoveAtMs: number };
export type FieldSpots = Readonly<Record<string, FieldSpot>>;

export type WanderContext = {
  nowMs: number;
  stage: StageSize;
  focusId: string | null;
  random: () => number;
};
