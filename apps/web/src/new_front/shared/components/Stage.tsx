import { useRef, type ReactNode } from "react";
import type { Direction } from "../../server";
import { useElementSize } from "../hooks/useElementSize";
import { StageContext } from "../lib/stageContext";
import { Clouds } from "./Clouds";
import "../styles/tokens.css";
import "../styles/stage.css";

type StageProps = {
  direction: Direction;
  children: ReactNode;
};

// The single scene of the game. Its measured size is shared with every layout below.
export function Stage({ direction, children }: StageProps) {
  const ref = useRef<HTMLElement>(null);
  const size = useElementSize(ref);

  return (
    <StageContext value={size}>
      <main ref={ref} className="nf-stage" dir={direction}>
        <Clouds />
        {children}
      </main>
    </StageContext>
  );
}
