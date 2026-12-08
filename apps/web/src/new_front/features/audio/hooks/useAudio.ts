import { useEffect } from "react";
import { startAudio, stopAudio } from "../lib/audioManager";

const UNLOCK_EVENTS = ["pointerup", "keydown", "click"] as const;

// Wait for a user gesture before creating the audio context
// (fixes a warning in chromium's dev tab)
export function useAudio() {
  useEffect(() => {
    const listeners = new AbortController();

    function unlock(event: Event) {
      if (!event.isTrusted || navigator.userActivation?.hasBeenActive === false)
		return;
      listeners.abort();
      startAudio();
    }

    if (navigator.userActivation?.hasBeenActive)
		startAudio();
    else {
      for (const name of UNLOCK_EVENTS) {
        window.addEventListener(name, unlock, { signal: listeners.signal });
      }
    }

    return () => {
      listeners.abort();
      stopAudio();
    };
  }, []);
}
