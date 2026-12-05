import { useState } from "react";
import type { SkyjoSnapshot } from "@ft/contracts";
import { useStage } from "../../../shared/hooks/useStage";
import { useWander } from "../../lobby";
import { useLeap, useTableLayout } from "../../table";
import { placeMember } from "../lib/castPlacement";
import { ME_KEY } from "../scene.constants";
import type { CastMember, ScenePhase } from "../scene.types";
import { CastCharacter } from "./CastCharacter";

type CastProps = {
  phase: ScenePhase;
  members: readonly CastMember[];
  match: SkyjoSnapshot | null;
};

// Every character on the stage. The same characters stay from screen to screen:
// only their position changes, so they walk instead of disappearing.
export function Cast({ phase, members, match }: CastProps) {
  const stage = useStage();
  const [menuKey, setMenuKey] = useState<string | null>(null);
  const { spots } = useWander(members.map(member => member.key), ME_KEY, phase === "lobby");
  const { layout } = useTableLayout(match);
  const { leap, leapKey } = useLeap(match, layout);

  const context = { phase, stage, spots, layout, match };
  const placed = members.flatMap(member => {
    const placement = placeMember(member, context);
    return placement ? [{ member, placement }] : [];
  });

  return (
    <>
      {placed.map(({ member, placement }) => (
        <CastCharacter
          key={member.key}
          member={member}
          placement={placement}
          leap={leap?.playerId === member.playerId ? leap : null}
          leapKey={leapKey}
          isMenuOpen={member.canKick && menuKey === member.key}
          onMenuChange={setMenuKey}
        />
      ))}
    </>
  );
}
