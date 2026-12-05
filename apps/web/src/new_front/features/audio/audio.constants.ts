import birds from "../../assets/audio/ambiance_birds.wav";
import wind from "../../assets/audio/ambiance_wind.wav";
import ost1 from "../../assets/audio/ost_1.mp3";
import ost2 from "../../assets/audio/ost_2.mp3";
import ost3 from "../../assets/audio/ost_3.mp3";
import ost4 from "../../assets/audio/ost_4.mp3";
import card1 from "../../assets/audio/card_1.wav";
import card2 from "../../assets/audio/card_2.wav";
import card3 from "../../assets/audio/card_3.wav";
import pop from "../../assets/audio/pop.wav";
import turnStart from "../../assets/audio/turn_start.wav";
import type { AmbienceTrack, Effect, EffectName } from "./audio.types";

// Background sounds, each looped forever on its own.
// The wind was recorded very low (about -44 dB): it is boosted to be heard under the birds.
export const AMBIENCE_TRACKS: readonly AmbienceTrack[] = [
  { url: wind, volume: 1.75 },
  { url: birds, volume: 0.54 },
];

// Songs, played one after the other in this order, starting with a random one.
export const MUSIC_TRACKS: readonly string[] = [ost1, ost2, ost3, ost4];
export const MUSIC_VOLUME = 0.5;

// The first song starts with the sound; the next ones each wait a random silence,
// in seconds, picked between these two.
export const MUSIC_DELAY_MIN_S = 15;
export const MUSIC_DELAY_MAX_S = 60;

// Seconds over which the end of an ambience loop melts into its next start.
export const AMBIENCE_CROSSFADE_S = 4;

// Seconds over which a song fades in, and fades out when the sound stops.
export const MUSIC_FADE_S = 2;

// At page opening, the first song and the ambiences fade in this much slower.
export const OPENING_FADE_FACTOR = 1.5;

// How long before the end of a loop its next pass is scheduled, in seconds.
export const SCHEDULE_AHEAD_S = 1;

export const MASTER_VOLUME = 0.8;

// Short sounds played on an action. Each play picks one of the variants at random and
// shifts its pitch at random, up or down, by at most `pitchSpread` semitones.
export const EFFECTS: Readonly<Record<EffectName, Effect>> = {
  card: { urls: [card1, card2, card3], volume: 0.7, pitchSpread: 3 },
  pop: { urls: [pop], volume: 0.5, pitchSpread: 2 },
  // A signal, not a noise: always at its own pitch.
  turnStart: { urls: [turnStart], volume: 0.6, pitchSpread: 0 },
};

// What makes the interface pop when clicked. Cards are left out: they have their own sound.
export const POP_SELECTOR = "button:not(.nf-card), a, select";

// A card put on a board is heard when it is smashed down, not when its player takes off.
export const SMASH_SOUND_DELAY_S = 0.5;

// Dealing: this many card sounds in a row, once the tables have appeared.
export const DEAL_SOUND_COUNT = 8;
export const DEAL_SOUND_START_S = 1.1;
export const DEAL_SOUND_STEP_S = 0.09;

// Where the sound controls are remembered between visits.
export const AUDIO_SETTINGS_KEY = "nf-audio-settings";

// Seconds a volume change takes, so that moving a slider never clicks.
export const VOLUME_SMOOTHING_S = 0.05;
