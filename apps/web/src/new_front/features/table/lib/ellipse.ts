import {
  BOTTOM_ANGLE_DEG,
  DESIGN_HEIGHT_PX,
  DESIGN_WIDTH_PX,
  ELLIPSE_RADIUS_BOTTOM_PX,
  ELLIPSE_RADIUS_TOP_PX,
  ELLIPSE_RADIUS_X_PX,
  ELLIPSE_TOP_LIMIT_PX,
  FULL_TURN_DEG,
  MY_SEAT_WEIGHT,
} from "../table.constants";
import type { StageSize } from "../../../shared/shared.types";
import type { EllipseRadii, Point } from "../table.types";

const DEG_TO_RAD = Math.PI / 180;

export function toRadians(degrees: number): number {
  return degrees * DEG_TO_RAD;
}

// The mockup's ellipse, shrunk on each axis when the stage is smaller than the design.
export function ellipseRadii(stage: StageSize): EllipseRadii {
  const scaleX = Math.min(1, stage.width / DESIGN_WIDTH_PX);
  const scaleY = Math.min(1, stage.height / DESIGN_HEIGHT_PX);
  return {
    x: ELLIPSE_RADIUS_X_PX * scaleX,
    bottom: ELLIPSE_RADIUS_BOTTOM_PX * scaleY,
    top: ELLIPSE_RADIUS_TOP_PX * scaleY,
    topLimit: ELLIPSE_TOP_LIMIT_PX * scaleY,
  };
}

// 90 degrees is the bottom of the screen (y grows downward). The top half is flattened.
export function ellipsePoint(degrees: number, radii: EllipseRadii): Point {
  const cos = Math.cos(toRadians(degrees));
  const sin = Math.sin(toRadians(degrees));
  const y = sin > 0 ? radii.bottom * sin : -Math.min(radii.top * -sin, radii.topLimit);
  return { x: radii.x * cos, y };
}

// Length of the ellipse from the bottom up to each degree: arcLengths[n] is n degrees further.
function arcLengths(radii: EllipseRadii): number[] {
  const lengths = [0];
  let previous = ellipsePoint(BOTTOM_ANGLE_DEG, radii);
  let total = 0;
  for (let step = 1; step <= FULL_TURN_DEG; step++) {
    const point = ellipsePoint(BOTTOM_ANGLE_DEG + step, radii);
    total += Math.hypot(point.x - previous.x, point.y - previous.y);
    lengths.push(total);
    previous = point;
  }
  return lengths;
}

function angleAtLength(lengths: readonly number[], target: number): number {
  const step = lengths.findIndex(length => length >= target);
  return BOTTOM_ANGLE_DEG + Math.max(0, step);
}

// Seats are spread by equal arc length, not equal angle, so they look evenly spaced.
export function seatAngles(seatCount: number, radii: EllipseRadii): number[] {
  const lengths = arcLengths(radii);
  const perimeter = lengths[FULL_TURN_DEG] ?? 0;
  const totalWeight = MY_SEAT_WEIGHT + (seatCount - 1);
  const angles = [BOTTOM_ANGLE_DEG];
  for (let seat = 1; seat < seatCount; seat++) {
    const weightBefore = MY_SEAT_WEIGHT / 2 + (seat - 0.5);
    angles.push(angleAtLength(lengths, (weightBefore / totalWeight) * perimeter));
  }
  return angles;
}
