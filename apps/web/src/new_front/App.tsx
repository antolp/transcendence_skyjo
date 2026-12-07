import { Scene } from "./features/scene";
import { useDirection } from "./server";
import { Stage } from "./shared/components/Stage";

// Entry of the new front: one stage, in the reading direction of the chosen language.
export function App() {
  const { direction } = useDirection();

  return (
    <Stage direction={direction}>
      <Scene />
    </Stage>
  );
}
