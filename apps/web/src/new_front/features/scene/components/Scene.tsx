import { useTranslation } from "../../../shared/hooks/useTranslation";
import { AudioControls, useMatchSounds } from "../../audio";
import { RoomContext } from "../../room";
import { useScene } from "../hooks/useScene";
import { castMembers } from "../lib/castMembers";
import { sceneLabel } from "../lib/sceneMessages";
import { Brand } from "./Brand";
import { Cast } from "./Cast";
import { PhaseView } from "./PhaseView";
import { SiteBar } from "./SiteBar";
import "../scene.css";

// The whole game on one stage: logo, sound controls, characters, and the controls of the
// current screen.
export function Scene() {
  const { t } = useTranslation();
  const scene = useScene();
  useMatchSounds(scene.match);

  const label = sceneLabel(scene);
  const isAtTable = scene.isInRoom && scene.phase !== "lobby";
  const isBrandCentered = scene.phase === "loading" || scene.phase === "join";

  return (
    <RoomContext value={scene.room}>
      <Brand isCentered={isBrandCentered} label={label ? t(label.key, label.values) : null} />
      <AudioControls />
      <SiteBar connection={scene.isInRoom ? scene.room.connection : null} canLeave={isAtTable} />
      <Cast phase={scene.phase} members={castMembers(scene)} match={scene.match} />
      <PhaseView scene={scene} />
    </RoomContext>
  );
}
