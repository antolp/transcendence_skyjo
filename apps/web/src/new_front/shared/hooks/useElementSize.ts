import { useEffect, useState, type RefObject } from "react";
import type { StageSize } from "../shared.types";

// Follows the rendered size of an element, so layouts can be computed from it.
export function useElementSize(ref: RefObject<HTMLElement | null>): StageSize {
  const [size, setSize] = useState<StageSize>({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      setSize({ width: element.clientWidth, height: element.clientHeight });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}
