import type { StageSize } from "../../../shared/shared.types";
import {
  BRAND_ASPECT,
  BRAND_BIG_MARGIN_PX,
  BRAND_BIG_MAX_PX,
  BRAND_CENTER_Y_RATIO,
  BRAND_CORNER_X_PX,
  BRAND_CORNER_Y_PX,
  BRAND_SMALL_MAX_PX,
  BRAND_SMALL_MIN_PX,
  BRAND_SMALL_RATIO,
} from "../scene.constants";

type BrandVars = {
  "brand-width": string;
  "brand-x": string;
  "brand-y": string;
  "brand-scale": number;
};

// The logo is laid out small in the corner. When centered, it is only moved and enlarged
// with a transform, which the browser can animate smoothly.
export function brandVars(stage: StageSize, isCentered: boolean): BrandVars {
  const ideal = stage.width * BRAND_SMALL_RATIO;
  const small = Math.max(BRAND_SMALL_MIN_PX, Math.min(BRAND_SMALL_MAX_PX, ideal));
  const width = `${Math.round(small)}px`;
  if (!isCentered) {
    return { "brand-width": width, "brand-x": "0px", "brand-y": "0px", "brand-scale": 1 };
  }
  const big = Math.min(BRAND_BIG_MAX_PX, stage.width - BRAND_BIG_MARGIN_PX);
  const x = (stage.width - big) / 2 - BRAND_CORNER_X_PX;
  const y = stage.height * BRAND_CENTER_Y_RATIO - (big * BRAND_ASPECT) / 2 - BRAND_CORNER_Y_PX;
  return {
    "brand-width": width,
    "brand-x": `${Math.round(x)}px`,
    "brand-y": `${Math.round(Math.max(0, y))}px`,
    "brand-scale": big / small,
  };
}
