import { useTranslation } from "../../../shared/hooks/useTranslation";
import { useMatchSounds } from "../../audio";
import { RoomContext } from "../../room";
import { useScene } from "../hooks/useScene";
import { castMembers } from "../lib/castMembers";
import { sceneIdentity, sceneLabel } from "../lib/sceneMessages";
import { Brand } from "./Brand";
import { Cast } from "./Cast";
import { PhaseView } from "./PhaseView";
import { SiteBar } from "./SiteBar";
import "../scene.css";

// The whole game on one stage: logo, site bar, characters, and the controls of the
// current screen.
export function Scene() {
  const { t } = useTranslation();
  const scene = useScene();
  useMatchSounds(scene.match);

  const label = sceneLabel(scene);
  const isBrandCentered = scene.phase === "loading" || scene.phase === "join";

  return (
    <RoomContext value={scene.room}>
      <Brand isCentered={isBrandCentered} label={label ? t(label.key, label.values) : null} />
      <SiteBar
        identity={sceneIdentity(scene, t)}
        connection={scene.isInRoom ? scene.room.connection : null}
        canLeave={scene.isInRoom}
      />
      <Cast phase={scene.phase} members={castMembers(scene)} match={scene.match} />
      <PhaseView scene={scene} />
    </RoomContext>
  );
}
