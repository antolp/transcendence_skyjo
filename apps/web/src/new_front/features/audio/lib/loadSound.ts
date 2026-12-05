// Downloads and decodes a sound file, ready to be played as many times as needed.
export async function loadSound(context: BaseAudioContext, url: string): Promise<AudioBuffer> {
  const response = await fetch(url);
  const data = await response.arrayBuffer();
  return context.decodeAudioData(data);
}
