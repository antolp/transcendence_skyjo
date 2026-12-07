import { useEffect, useState } from "react";
import { useStage } from "../../../shared/hooks/useStage";
import { TICK_MS } from "../lobby.constants";
import type { FieldSpots } from "../lobby.types";
import { advanceWander } from "../lib/wander";

const ID_SEPARATOR = ",";

type Wander = {
  spots: FieldSpots;
};

// Makes the given characters stroll on the field for as long as `isActive` is true.
export function useWander(
  ids: readonly string[],
  focusId: string | null,
  isActive: boolean,
): Wander {
  const stage = useStage();
  const [spots, setSpots] = useState<FieldSpots>({});
  // A string changes only when the list really changes, unlike a new array on each render.
  const idList = ids.join(ID_SEPARATOR);
  const { width, height } = stage;

  useEffect(() => {
    if (!isActive) return;
    const currentIds = idList === "" ? [] : idList.split(ID_SEPARATOR);
    function tick() {
      const context = { nowMs: Date.now(), stage: { width, height }, focusId, random: Math.random };
      setSpots(previous => advanceWander(previous, currentIds, context));
    }
    tick();
    const timer = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(timer);
  }, [isActive, idList, focusId, width, height]);

  return { spots };
}
