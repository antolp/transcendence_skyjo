import type { ReactNode } from "react";
import { cssVars } from "../lib/cssVars";
import type { PinLayer, PinMotion } from "../shared.types";
import "../styles/stage.css";

type PinProps = {
  x: number;
  y: number;
  layer: PinLayer;
  depth?: number;
  motion?: PinMotion | undefined;
  children: ReactNode;
};

// Centers its children on a point, in pixels from the stage anchor.
export function Pin({ x, y, layer, depth = 0, motion, children }: PinProps) {
  const style = cssVars({
    x: `${x}px`,
    y: `${y}px`,
    depth,
    "move-duration": `${motion?.durationS ?? 0}s`,
    "move-easing": motion?.easing ?? "linear",
  });

  return (
    <div className={`nf-pin nf-pin--${layer}`} style={style}>
      {children}
    </div>
  );
}
