import {
  MUSIC_DELAY_MAX_S,
  MUSIC_DELAY_MIN_S,
  MUSIC_FADE_S,
  MUSIC_TRACKS,
  MUSIC_VOLUME,
  OPENING_FADE_FACTOR,
} from "../audio.constants";
import type { StopSound } from "../audio.types";
import { fadeInCurve } from "./fadeCurves";
import { loadSound } from "./loadSound";

function randomDelayMs(): number {
  const seconds = MUSIC_DELAY_MIN_S + Math.random() * (MUSIC_DELAY_MAX_S - MUSIC_DELAY_MIN_S);
  return seconds * 1000;
}

// Plays one song through its own fader, fading in over `fadeS` seconds, and calls `onEnd`
// when it is over.
async function playSong(output: GainNode, url: string, fadeS: number, onEnd: () => void) {
  const { context } = output;
  const buffer = await loadSound(context, url);
  const gain = context.createGain();
  const source = context.createBufferSource();
  gain.gain.setValueCurveAtTime(fadeInCurve(MUSIC_VOLUME), context.currentTime, fadeS);
  source.buffer = buffer;
  source.connect(gain).connect(output);
  source.addEventListener("ended", () => {
    gain.disconnect();
    onEnd();
  });
  source.start();
  return source;
}

// The songs take turns, starting at once with a random one that fades in slowly; the next
// ones each come after a random silence.
export function playMusic(output: GainNode): StopSound {
  let index = Math.floor(Math.random() * MUSIC_TRACKS.length);
  let isStopped = false;
  let fadeS = MUSIC_FADE_S * OPENING_FADE_FACTOR;
  let current: AudioBufferSourceNode | null = null;
  let timer = 0;

  function playAfter(delayMs: number) {
    timer = window.setTimeout(async () => {
      const url = MUSIC_TRACKS[index];
      if (isStopped || url === undefined) return;
      index = (index + 1) % MUSIC_TRACKS.length;
      current = await playSong(output, url, fadeS, () => playAfter(randomDelayMs()));
      fadeS = MUSIC_FADE_S;
      if (isStopped) current.stop();
    }, delayMs);
  }

  playAfter(0);

  return () => {
    isStopped = true;
    window.clearTimeout(timer);
    current?.stop();
  };
}
