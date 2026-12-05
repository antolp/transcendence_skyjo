import { EFFECTS, MUSIC_FADE_S } from "../audio.constants";
import type { AudioLayers, EffectName, StopSound } from "../audio.types";
import { createAudioLayers, followAudioSettings } from "./audioLayers";
import { loadEffectBank, pickVariant, type EffectBank } from "./effectBank";
import { playOneShot } from "./oneShot";
import { randomPitchRate } from "./pitch";
import { startSoundscape } from "./soundscape";

// Everything that makes sound, in one place: one audio clock, three layers (ambience,
// music, effects), the background soundscape and the bank of short effects.
type AudioEngine = {
  context: AudioContext;
  layers: AudioLayers;
  effects: EffectBank;
  stops: StopSound[];
};

let engine: AudioEngine | null = null;

// Calls `onRunning` once the audio clock runs. A browser may hold it until the visitor
// has touched the page: nothing is scheduled before, so nothing piles up.
function whenRunning(context: AudioContext, onRunning: () => void) {
  if (context.state === "running") return onRunning();
  function check() {
    if (context.state !== "running") return;
    context.removeEventListener("statechange", check);
    onRunning();
  }
  context.addEventListener("statechange", check);
}

// Turns the sound on. It asks to play at once; see resumeAudio if the browser says no.
export function startAudio() {
  if (engine) return;
  const context = new AudioContext();
  const layers = createAudioLayers(context);
  const started: AudioEngine = { context, layers, effects: new Map(), stops: [] };
  engine = started;
  started.stops.push(followAudioSettings(layers));
  void loadEffectBank(context).then(bank => { started.effects = bank; });
  whenRunning(context, () => started.stops.push(startSoundscape(layers)));
  void context.resume();
}

// Lets the sound start from a click or a key press, when the browser was holding it.
export function resumeAudio() {
  void engine?.context.resume();
}

// Turns everything off, with a short fade.
export function stopAudio() {
  const stopped = engine;
  if (!stopped) return;
  engine = null;
  const { context, layers, stops } = stopped;
  layers.master.gain.setTargetAtTime(0, context.currentTime, MUSIC_FADE_S / 4);
  window.setTimeout(() => {
    stops.forEach(stop => stop());
    void context.close();
  }, MUSIC_FADE_S * 1000);
}

// Plays a short effect on the effects layer, at a random pitch, now or after `delayS`
// seconds. Does nothing while the sound is not running: an effect is never played late.
export function playEffect(name: EffectName, delayS = 0) {
  if (!engine || engine.context.state !== "running") return;
  const buffer = pickVariant(engine.effects, name);
  if (!buffer) return;
  const { volume, pitchSpread } = EFFECTS[name];
  const rate = randomPitchRate(pitchSpread);
  playOneShot(buffer, engine.layers.effects, { volume, rate, delayS });
}
