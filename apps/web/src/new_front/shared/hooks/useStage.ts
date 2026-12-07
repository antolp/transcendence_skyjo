import { useContext } from "react";
import { StageContext } from "../lib/stageContext";
import type { StageSize } from "../shared.types";

export function useStage(): StageSize {
  const size = useContext(StageContext);
  if (!size) throw new Error("useStage must be used inside <Stage>");
  return size;
}
