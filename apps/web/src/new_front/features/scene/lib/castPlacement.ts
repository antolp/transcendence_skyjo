import { percentToOffset } from "../../../shared/lib/stageAnchor";
import type { StageSize } from "../../../shared/shared.types";
import { FIELD_CENTER_X, FOCUS_ENTRY_Y, type FieldSpot } from "../../lobby";
import { findWinners } from "../../match-end";
import type { SeatPlacement } from "../../table";
import {
  CHOOSE_AVATAR_MAX_PX,
  CHOOSE_AVATAR_RATIO,
  FIELD_AVATAR_MAX_PX,
  FIELD_AVATAR_MIN_PX,
  FIELD_AVATAR_RATIO,
  MIN_SEAT_AVATAR_PX,
  MY_SEAT_AVATAR_PX,
  SEAT_AVATAR_PX,
  SEAT_WALK_S,
} from "../scene.constants";
import type { CastContext, CastMember, CastPlacement } from "../scene.types";

const STILL = { durationS: 0, easing: "linear" } as const;

// Alone in the middle, a little bigger, where the lobby will pick the character up.
function choosePlacement(stage: StageSize): CastPlacement {
  const avatarSizePx = Math.min(CHOOSE_AVATAR_MAX_PX, stage.width * CHOOSE_AVATAR_RATIO);
  const point = percentToOffset(FIELD_CENTER_X, FOCUS_ENTRY_Y, stage);
  const look = { layer: "field", nameSide: "below", animation: "bob" } as const;
  return { ...point, ...look, depth: FOCUS_ENTRY_Y, motion: STILL, avatarSizePx, isActive: false };
}

function fieldPlacement(spot: FieldSpot, stage: StageSize): CastPlacement {
  const ideal = stage.width * FIELD_AVATAR_RATIO;
  const avatarSizePx = Math.max(FIELD_AVATAR_MIN_PX, Math.min(FIELD_AVATAR_MAX_PX, ideal));
  const point = percentToOffset(spot.xPercent, spot.yPercent, stage);
  // Lower on the field means closer to the viewer, so drawn in front.
  const look = { layer: "field", nameSide: "below", animation: "bob" } as const;
  const motion = { durationS: spot.durationS, easing: "linear" } as const;
  const depth = Math.round(spot.yPercent);
  return { ...point, ...look, depth, motion, avatarSizePx, isActive: false };
}

function seatPlacement(seat: SeatPlacement, context: CastContext): CastPlacement {
  const phase = context.match?.public.phase;
  const isActive = phase?.kind === "turn" && phase.playerId === seat.playerId;
  const winners = phase?.kind === "match-end" ? findWinners(context.match?.public.seats ?? []) : [];
  const hasWon = winners.some(winner => winner.playerId === seat.playerId);
  const basePx = seat.isFeatured ? MY_SEAT_AVATAR_PX : SEAT_AVATAR_PX;
  return {
    ...seat.head,
    layer: "heads",
    depth: seat.headDepth,
    motion: { durationS: SEAT_WALK_S, easing: "ease-in-out" },
    avatarSizePx: Math.max(MIN_SEAT_AVATAR_PX, basePx * seat.scale),
    nameSide: seat.nameSide,
    animation: hasWon ? "hop" : "none",
    isActive,
  };
}

// Where one character stands on the current screen, or null when it is not shown.
export function placeMember(member: CastMember, context: CastContext): CastPlacement | null {
  switch (context.phase) {
    case "loading":
    case "join":
      return null;
    case "choose":
      return member.isMe ? choosePlacement(context.stage) : null;
    case "lobby": {
      const spot = context.spots[member.key];
      if (spot) return fieldPlacement(spot, context.stage);
      // The stroll has not started yet: the viewer waits where the choose screen left them.
      return member.isMe ? choosePlacement(context.stage) : null;
    }
    case "table":
    case "round-end":
    case "match-end": {
      const seat = context.layout.seats.find(placed => placed.playerId === member.playerId);
      return seat ? seatPlacement(seat, context) : null;
    }
  }
}
