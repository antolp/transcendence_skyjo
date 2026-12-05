import { useEffect } from "react";
import { resumeAudio, startAudio, stopAudio } from "../lib/audioManager";

const UNLOCK_EVENTS = ["pointerdown", "keydown"] as const;

// Plays the game's sound for as long as the page is open, from the moment it opens.
// Browsers may refuse sound until the visitor has touched the page: it then starts at the
// first click or key press.
export function useAudio() {
  useEffect(() => {
    startAudio();

    function unlock() {
      UNLOCK_EVENTS.forEach(name => window.removeEventListener(name, unlock));
      resumeAudio();
    }

    UNLOCK_EVENTS.forEach(name => window.addEventListener(name, unlock));
    return () => {
      UNLOCK_EVENTS.forEach(name => window.removeEventListener(name, unlock));
      stopAudio();
    };
  }, []);
}
