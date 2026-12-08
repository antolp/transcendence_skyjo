import { useRef, type ReactNode } from "react";
import type { Direction } from "../../server";
import { useElementSize } from "../hooks/useElementSize";
import { StageContext } from "../lib/stageContext";
import { useTheme } from "../lib/theme";
import { Clouds } from "./Clouds";
import "../styles/tokens.css";
import "../styles/stage.css";

// Use the solid ocean color when the optional tile is absent.
const [oceanTile] = Object.values(import.meta.glob<string>("../../assets/ui/bg_tile_ocean.svg", {
  eager: true,
  import: "default",
  query: "?url",
}));

type StageProps = {
  direction: Direction;
  children: ReactNode;
};

// The single scene of the game. Its measured size is shared with every layout below.
export function Stage({ direction, children }: StageProps) {
  const ref = useRef<HTMLElement>(null);
  const size = useElementSize(ref);
  const { theme } = useTheme();
  const backgroundImage = theme === "ocean" && oceanTile ? `url("${oceanTile}")` : undefined;

  return (
    <StageContext value={size}>
      <main ref={ref} className="nf-stage" dir={direction} data-theme={theme} style={{ backgroundImage }}>
        <Clouds />
        {children}
      </main>
    </StageContext>
  );
}
