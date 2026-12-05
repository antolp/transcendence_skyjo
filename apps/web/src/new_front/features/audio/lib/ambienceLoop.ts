import { AMBIENCE_CROSSFADE_S, OPENING_FADE_FACTOR, SCHEDULE_AHEAD_S } from "../audio.constants";
import type { StopSound } from "../audio.types";
import { fadeInCurve, fadeOutCurve } from "./fadeCurves";

type Pass = { source: AudioBufferSourceNode; gain: GainNode };

// When a pass starts, and how long it takes to fade in.
type PassTiming = { startAt: number; fadeInS: number };

// One play of the whole sound: it fades in while the previous pass fades out, and fades out
// while the next one fades in.
function playPass(buffer: AudioBuffer, output: GainNode, timing: PassTiming, volume: number) {
  const { context } = output;
  const { startAt, fadeInS } = timing;
  const gain = context.createGain();
  const source = context.createBufferSource();
  const fadeOutAt = startAt + buffer.duration - AMBIENCE_CROSSFADE_S;
  gain.gain.setValueCurveAtTime(fadeInCurve(volume), startAt, fadeInS);
  gain.gain.setValueCurveAtTime(fadeOutCurve(volume), fadeOutAt, AMBIENCE_CROSSFADE_S);
  source.buffer = buffer;
  source.connect(gain).connect(output);
  source.start(startAt);
  source.addEventListener("ended", () => gain.disconnect());
  const pass: Pass = { source, gain };
  return pass;
}

// Loops a sound forever, each pass crossfading into the next so the seam is never heard.
export function loopAmbience(buffer: AudioBuffer, output: GainNode, volume: number): StopSound {
  const { context } = output;
  const passes = new Set<Pass>();
  const period = buffer.duration - AMBIENCE_CROSSFADE_S;
  let timer = 0;

  function schedule(startAt: number, fadeInS: number) {
    const pass = playPass(buffer, output, { startAt, fadeInS }, volume);
    passes.add(pass);
    pass.source.addEventListener("ended", () => passes.delete(pass));
    const nextAt = startAt + period;
    const waitMs = (nextAt - context.currentTime - SCHEDULE_AHEAD_S) * 1000;
    timer = window.setTimeout(() => schedule(nextAt, AMBIENCE_CROSSFADE_S), Math.max(0, waitMs));
  }

  // The very first pass has nothing to crossfade with: it fades in slowly, from silence.
  schedule(context.currentTime, AMBIENCE_CROSSFADE_S * OPENING_FADE_FACTOR);

  return () => {
    window.clearTimeout(timer);
    passes.forEach(pass => pass.source.stop());
    passes.clear();
  };
}
