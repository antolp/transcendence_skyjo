import { AUDIO_SETTINGS_KEY } from "../audio.constants";
import type { AudioSettings } from "../audio.types";

const DEFAULT_SETTINGS: AudioSettings = {
  isMuted: false,
  ambienceVolume: 1,
  musicVolume: 1,
  effectsVolume: 1,
};

function volumeOf(value: unknown, fallback: number): number {
  return typeof value === "number" && value >= 0 && value <= 1 ? value : fallback;
}

// The settings saved at the last visit, or the defaults if there are none or they are broken.
function loadSettings(): AudioSettings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(AUDIO_SETTINGS_KEY) ?? "null");
    if (typeof saved !== "object" || saved === null) return DEFAULT_SETTINGS;
    const fields = new Map(Object.entries(saved));
    return {
      isMuted: fields.get("isMuted") === true,
      ambienceVolume: volumeOf(fields.get("ambienceVolume"), DEFAULT_SETTINGS.ambienceVolume),
      musicVolume: volumeOf(fields.get("musicVolume"), DEFAULT_SETTINGS.musicVolume),
      effectsVolume: volumeOf(fields.get("effectsVolume"), DEFAULT_SETTINGS.effectsVolume),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// One store for the whole page: the controls write to it, the sound engine listens to it.
let current = loadSettings();
const listeners = new Set<() => void>();

export function getAudioSettings(): AudioSettings {
  return current;
}

export function updateAudioSettings(change: Partial<AudioSettings>) {
  current = { ...current, ...change };
  localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(current));
  listeners.forEach(listener => listener());
}

export function subscribeAudioSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
