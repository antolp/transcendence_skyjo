import {
  DESIGN_HEIGHT_PX,
  MIN_MY_SCALE,
  MIN_OPPONENT_SCALE,
  MY_TABLE_FULL_WIDTH_PX,
  MY_TABLE_HEIGHT_PX,
  MY_TABLE_WIDTH_PX,
  OPPONENT_SAFETY,
  OPPONENT_TABLE_HEIGHT_PX,
  OPPONENT_TABLE_WIDTH_PX,
  STAGE_EDGE_MARGIN_PX,
} from "../table.constants";
import type { StageSize } from "../../../shared/shared.types";
import type { Point } from "../table.types";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// My table keeps its full size as long as the stage is tall and wide enough for it.
export function featuredScale(stage: StageSize): number {
  const byWidth = stage.width / MY_TABLE_FULL_WIDTH_PX;
  const byHeight = stage.height / DESIGN_HEIGHT_PX;
  return clamp(Math.min(byWidth, byHeight), MIN_MY_SCALE, 1);
}

// Largest scale at which two tables do not overlap: they only need to clear on one axis.
function pairScale(first: Point, second: Point, firstIsMine: boolean, myScale: number): number {
  const gapX = Math.abs(first.x - second.x);
  const gapY = Math.abs(first.y - second.y);
  if (!firstIsMine) {
    return Math.max(gapX / OPPONENT_TABLE_WIDTH_PX, gapY / OPPONENT_TABLE_HEIGHT_PX);
  }
  const freeX = 2 * gapX - MY_TABLE_WIDTH_PX * myScale;
  const freeY = 2 * gapY - MY_TABLE_HEIGHT_PX * myScale;
  return Math.max(freeX / OPPONENT_TABLE_WIDTH_PX, freeY / OPPONENT_TABLE_HEIGHT_PX);
}

// Largest scale at which a table at this point stays inside the stage.
function edgeScale(point: Point, stage: StageSize): number {
  const room = stage.width / 2 - Math.abs(point.x) - STAGE_EDGE_MARGIN_PX;
  return (2 * room) / OPPONENT_TABLE_WIDTH_PX;
}

// One scale for every opponent table: the largest that avoids any overlap.
export function opponentScale(points: readonly Point[], myScale: number, stage: StageSize): number {
  let scale = myScale;
  points.forEach((first, firstIndex) => {
    if (firstIndex > 0) scale = Math.min(scale, edgeScale(first, stage));
    points.slice(firstIndex + 1).forEach(second => {
      scale = Math.min(scale, pairScale(first, second, firstIndex === 0, myScale));
    });
  });
  return clamp(scale * OPPONENT_SAFETY, MIN_OPPONENT_SCALE, 1);
}
