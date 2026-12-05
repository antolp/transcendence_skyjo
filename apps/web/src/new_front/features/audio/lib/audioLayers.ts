import { MASTER_VOLUME, VOLUME_SMOOTHING_S } from "../audio.constants";
import type { AudioLayers, AudioSettings, StopSound } from "../audio.types";
import { getAudioSettings, subscribeAudioSettings } from "./audioSettings";

// Sets each layer to the volume chosen in the sound controls, smoothly.
function applySettings(layers: AudioLayers, settings: AudioSettings) {
  const { currentTime } = layers.master.context;
  const on = settings.isMuted ? 0 : 1;
  const smoothing = VOLUME_SMOOTHING_S;
  layers.ambience.gain.setTargetAtTime(settings.ambienceVolume * on, currentTime, smoothing);
  layers.music.gain.setTargetAtTime(settings.musicVolume * on, currentTime, smoothing);
  layers.effects.gain.setTargetAtTime(settings.effectsVolume * on, currentTime, smoothing);
}

// Builds the layers: ambience, music and effects each go through their own volume, then
// all through the master volume to the speakers.
export function createAudioLayers(context: AudioContext): AudioLayers {
  const layers: AudioLayers = {
    ambience: context.createGain(),
    music: context.createGain(),
    effects: context.createGain(),
    master: context.createGain(),
  };
  layers.master.gain.value = MASTER_VOLUME;
  layers.ambience.connect(layers.master);
  layers.music.connect(layers.master);
  layers.effects.connect(layers.master);
  layers.master.connect(context.destination);
  return layers;
}

// Keeps the layers in step with the sound controls, from now until the returned stop.
export function followAudioSettings(layers: AudioLayers): StopSound {
  const settings = getAudioSettings();
  const on = settings.isMuted ? 0 : 1;
  layers.ambience.gain.value = settings.ambienceVolume * on;
  layers.music.gain.value = settings.musicVolume * on;
  layers.effects.gain.value = settings.effectsVolume * on;
  return subscribeAudioSettings(() => applySettings(layers, getAudioSettings()));
}
