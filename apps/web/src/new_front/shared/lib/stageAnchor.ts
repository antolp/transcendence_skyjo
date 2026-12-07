import type { StageSize } from "../shared.types";

// Must match the position of .nf-pin in stage.css: every Pin offset starts from this point.
const ANCHOR_X_PERCENT = 50;
export const ANCHOR_Y_PERCENT = 44;
export const PERCENT = 100;

// Turns a position given in percent of the stage into pixels from the stage anchor.
export function percentToOffset(xPercent: number, yPercent: number, stage: StageSize) {
  return {
    x: Math.round(((xPercent - ANCHOR_X_PERCENT) / PERCENT) * stage.width),
    y: Math.round(((yPercent - ANCHOR_Y_PERCENT) / PERCENT) * stage.height),
  };
}
