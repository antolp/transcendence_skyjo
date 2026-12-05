import { useSyncExternalStore } from "react";
import type { AudioSettings } from "../audio.types";
import { getAudioSettings, subscribeAudioSettings } from "../lib/audioSettings";

type AudioSettingsState = {
  settings: AudioSettings;
};

// The sound controls as they stand, refreshed whenever one changes.
export function useAudioSettings(): AudioSettingsState {
  const settings = useSyncExternalStore(subscribeAudioSettings, getAudioSettings);
  return { settings };
}
