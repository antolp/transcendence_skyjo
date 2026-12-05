// All sizes below are the mockup's, drawn for a 1440 x 900 stage.
export const DESIGN_WIDTH_PX = 1440;
export const DESIGN_HEIGHT_PX = 900;

// Seats sit on an ellipse that is flatter at the top than at the bottom.
export const ELLIPSE_RADIUS_X_PX = 540;
export const ELLIPSE_RADIUS_BOTTOM_PX = 290;
export const ELLIPSE_RADIUS_TOP_PX = 250;
export const ELLIPSE_TOP_LIMIT_PX = 175;

// My seat takes more room on the ellipse than an opponent's.
export const MY_SEAT_WEIGHT = 1.6;
export const BOTTOM_ANGLE_DEG = 90;
export const FULL_TURN_DEG = 360;

export const MY_TABLE_WIDTH_PX = 351;
export const MY_TABLE_HEIGHT_PX = 343;
export const OPPONENT_TABLE_WIDTH_PX = 237;
export const OPPONENT_TABLE_HEIGHT_PX = 231;
// Part of a table image that lies above its anchor point.
export const TABLE_ANCHOR_RATIO = 0.436;
export const OPPONENT_TABLE_BOTTOM_PX = 130;

export const MIN_OPPONENT_SCALE = 0.3;
export const MIN_MY_SCALE = 0.45;
export const OPPONENT_SAFETY = 0.98;
// Narrowest stage on which my table is drawn at full size.
export const MY_TABLE_FULL_WIDTH_PX = 400;
export const STAGE_EDGE_MARGIN_PX = 8;

// A seated head stands just outside the table edge, on the ellipse's outer side.
export const HEAD_REACH_X_PX = 111;
export const HEAD_REACH_Y_PX = 94;
export const HEAD_GAP_PX = 42;
export const HEAD_EDGE_MARGIN_PX = 70;
export const MY_HEAD_OFFSET_PX = 135;
// A name goes above the head only when the head is clearly above its table.
export const NAME_ABOVE_RATIO = 1.4;

// On a phone the top of the stage is kept for the logo, the links and the scores.
export const PHONE_MAX_WIDTH_PX = 700;
export const PHONE_TOP_BAND_PX = 120;

export const DEPTH_OFFSET_PX = 500;
export const DEPTH_STEP_PX = 10;

// Middles of the two piles, measured from the middle of the centre (before scaling).
export const DECK_OFFSET_X_PX = -43;
export const DISCARD_OFFSET_X_PX = 43;

// A held card stands beside the holder's head, on the side given by handPoint().
// Distances from the middle of the head to the middle of the card, before scaling.
export const MY_HAND_REACH_PX = 100;
export const HAND_REACH_PX = 86;
export const HAND_DROP_PX = 14;

// A player who leaps to a slot lands just under it, so that the slot stays visible:
// distance from the middle of the slot to the middle of the head, before scaling.
export const MY_LEAP_LANDING_PX = 78;
export const LEAP_LANDING_PX = 54;

// The sentences that tell the viewer what to do are hidden (still read by screen readers):
// the breathing cards and the contextual pile names carry the message alone.
export const SHOWS_ACTION_TEXT = false;

// Card sizes on a board, before scaling. They must match --card-width in cards.css.
export const MY_CARD_WIDTH_PX = 50;
export const OPPONENT_CARD_WIDTH_PX = 34;
export const CARD_HEIGHT_RATIO = 71 / 50;
export const CARD_GAP_PX = 2;
export const BOARD_COLUMNS = 4;

export const SETUP_REVEAL_COUNT = 2;
export const BOARD_SIZE = 12;
