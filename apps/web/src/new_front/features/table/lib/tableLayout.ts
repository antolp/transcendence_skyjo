import {
  DEPTH_OFFSET_PX,
  DEPTH_STEP_PX,
  HEAD_EDGE_MARGIN_PX,
  HEAD_GAP_PX,
  HEAD_REACH_X_PX,
  HEAD_REACH_Y_PX,
  MY_HEAD_OFFSET_PX,
  MY_TABLE_HEIGHT_PX,
  NAME_ABOVE_RATIO,
  OPPONENT_TABLE_BOTTOM_PX,
  PHONE_MAX_WIDTH_PX,
  PHONE_TOP_BAND_PX,
  TABLE_ANCHOR_RATIO,
} from "../table.constants";
import { ANCHOR_Y_PERCENT, PERCENT } from "../../../shared/lib/stageAnchor";
import type { StageSize } from "../../../shared/shared.types";
import type { NameSide, Point, SeatPlacement, TableLayout } from "../table.types";
import { ellipsePoint, ellipseRadii, seatAngles, toRadians } from "./ellipse";
import { featuredScale, opponentScale } from "./tableScale";

// Lower on screen means closer to the viewer, so drawn in front.
function depthOf(y: number): number {
  return Math.round((y + DEPTH_OFFSET_PX) / DEPTH_STEP_PX);
}

// The head stands outside the table, in the direction that points away from the centre.
function opponentHead(table: Point, degrees: number, scale: number, stage: StageSize): Point {
  const cos = Math.cos(toRadians(degrees));
  const sin = Math.sin(toRadians(degrees));
  const reachX = HEAD_REACH_X_PX * scale;
  const reachY = HEAD_REACH_Y_PX * scale;
  const tableEdge = 1 / Math.sqrt((cos / reachX) ** 2 + (sin / reachY) ** 2);
  const distance = tableEdge + HEAD_GAP_PX * scale;
  const limit = stage.width / 2 - HEAD_EDGE_MARGIN_PX * scale;
  const x = Math.max(-limit, Math.min(limit, table.x + distance * cos));
  return { x: Math.round(x), y: Math.round(table.y + distance * sin) };
}

function nameSideOf(table: Point, head: Point): NameSide {
  const offsetX = head.x - table.x;
  const offsetY = head.y - table.y;
  const isAboveTable = offsetY < 0 && Math.abs(offsetX) <= Math.abs(offsetY) * NAME_ABOVE_RATIO;
  return isAboveTable ? "above" : "below";
}

function featuredSeat(playerId: string, table: Point, scale: number): SeatPlacement {
  const head = { x: 0, y: Math.round(table.y + MY_HEAD_OFFSET_PX * scale) };
  return {
    playerId,
    isFeatured: true,
    table,
    head,
    scale,
    nameSide: "inline",
    tableDepth: depthOf(table.y),
    headDepth: depthOf(head.y),
  };
}

// Vertical middle of the free space between the top tables and my table.
function centerOf(seats: readonly SeatPlacement[], myScale: number): number {
  const [mine, ...opponents] = seats;
  if (!mine) return 0;
  const myTableTop = mine.table.y - TABLE_ANCHOR_RATIO * MY_TABLE_HEIGHT_PX * myScale;
  const tops = opponents.map(seat => seat.table.y);
  const highest = tops.length > 0 ? Math.min(...tops) : -mine.table.y;
  const topTablesBottom = highest + OPPONENT_TABLE_BOTTOM_PX * (opponents[0]?.scale ?? 1);
  return Math.round((topTablesBottom + myTableTop) / 2);
}

// The part of the stage the tables may use, and how far its anchor is below the stage's.
function playArea(stage: StageSize): { area: StageSize; shiftY: number } {
  if (stage.width > PHONE_MAX_WIDTH_PX) return { area: stage, shiftY: 0 };
  const area = { width: stage.width, height: stage.height - PHONE_TOP_BAND_PX };
  const belowAnchorRatio = 1 - ANCHOR_Y_PERCENT / PERCENT;
  return { area, shiftY: Math.round(PHONE_TOP_BAND_PX * belowAnchorRatio) };
}

// Places every seat around the ellipse. The first player id sits at the bottom centre.
export function computeTableLayout(playerIds: readonly string[], stage: StageSize): TableLayout {
  const { area, shiftY } = playArea(stage);
  const radii = ellipseRadii(area);
  const angles = seatAngles(playerIds.length, radii);
  const points = angles.map(angle => {
    const point = ellipsePoint(angle, radii);
    return { x: Math.round(point.x), y: Math.round(point.y) + shiftY };
  });
  const myScale = featuredScale(area);
  const scale = opponentScale(points, myScale, area);

  const seats = playerIds.flatMap((playerId, index): SeatPlacement[] => {
    const table = points[index];
    const angle = angles[index];
    if (!table || angle === undefined) return [];
    if (index === 0) return [featuredSeat(playerId, table, myScale)];
    const head = opponentHead(table, angle, scale, area);
    const nameSide = nameSideOf(table, head);
    const depths = { tableDepth: depthOf(table.y), headDepth: depthOf(head.y) };
    return [{ playerId, isFeatured: false, table, head, scale, nameSide, ...depths }];
  });

  return { seats, centerY: centerOf(seats, myScale), featuredScale: myScale };
}
