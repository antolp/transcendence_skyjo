import { useAudio, useUiSounds } from "./features/audio";
import { Scene } from "./features/scene";
import { useDirection } from "./server";
import { Stage } from "./shared/components/Stage";

// Entry of the new front: one stage, in the reading direction of the chosen language,
// with the game's sound playing under it.
export function App() {
  const { direction } = useDirection();
  useAudio();
  useUiSounds();

  return (
    <Stage direction={direction}>
      <Scene />
    </Stage>
  );
}
