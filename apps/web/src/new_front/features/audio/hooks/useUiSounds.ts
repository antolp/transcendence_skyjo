import { useEffect } from "react";
import { POP_SELECTOR } from "../audio.constants";
import { playEffect } from "../lib/audioManager";

// Makes every button, link and menu of the page pop when clicked: one listener for the
// whole interface, so no component has to ask for its own sound.
export function useUiSounds() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const isControl = event.target instanceof Element && event.target.closest(POP_SELECTOR);
      if (isControl) playEffect("pop");
    }

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);
}
