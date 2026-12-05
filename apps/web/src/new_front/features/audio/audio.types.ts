export type AmbienceTrack = {
  url: string;
  // 1 is the level of the file; above 1 boosts a quiet recording.
  volume: number;
};

export type EffectName = "card" | "pop" | "turnStart";

export type Effect = {
  // Variants of the same sound: one is picked at random each time.
  urls: readonly string[];
  // 0 to 1.
  volume: number;
  // Largest random pitch shift, in semitones, up or down.
  pitchSpread: number;
};

// The three layers of sound, each with its own volume, mixed into `master`.
export type AudioLayers = {
  ambience: GainNode;
  music: GainNode;
  effects: GainNode;
  master: GainNode;
};

// Stops something that is playing. Safe to call more than once.
export type StopSound = () => void;

// What the player chose in the sound controls. Volumes go from 0 to 1.
export type AudioSettings = {
  isMuted: boolean;
  ambienceVolume: number;
  musicVolume: number;
  effectsVolume: number;
};
