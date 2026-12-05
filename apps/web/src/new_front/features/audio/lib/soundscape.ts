import { AMBIENCE_TRACKS } from "../audio.constants";
import type { AudioLayers, StopSound } from "../audio.types";
import { loopAmbience } from "./ambienceLoop";
import { loadSound } from "./loadSound";
import { playMusic } from "./musicPlaylist";

// Starts every ambience loop on the ambience layer.
async function startAmbiences(output: GainNode): Promise<StopSound[]> {
  const buffers = await Promise.all(
    AMBIENCE_TRACKS.map(track => loadSound(output.context, track.url)),
  );
  return buffers.map((buffer, index) =>
    loopAmbience(buffer, output, AMBIENCE_TRACKS[index]?.volume ?? 0),
  );
}

// The background of the game: ambiences looping under songs that come and go.
export function startSoundscape(layers: AudioLayers): StopSound {
  const stops: StopSound[] = [playMusic(layers.music)];
  void startAmbiences(layers.ambience).then(ambienceStops => stops.push(...ambienceStops));
  return () => stops.forEach(stop => stop());
}
