type OneShot = {
  // 0 to 1.
  volume: number;
  // Playback speed: 1 is the original pitch.
  rate: number;
  // Seconds from now before it is heard.
  delayS: number;
};

// Plays a short sound once on a layer, and cleans up after itself.
export function playOneShot(buffer: AudioBuffer, output: GainNode, shot: OneShot) {
  const { context } = output;
  const gain = context.createGain();
  const source = context.createBufferSource();
  gain.gain.value = shot.volume;
  source.buffer = buffer;
  source.playbackRate.value = shot.rate;
  source.connect(gain).connect(output);
  source.addEventListener("ended", () => gain.disconnect());
  source.start(context.currentTime + shot.delayS);
}
