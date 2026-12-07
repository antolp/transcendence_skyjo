import type { RoomExit } from "../../../server";
import type { TranslationKey } from "../../../shared/i18n/translations";
import { phaseMessage, type Message } from "../../table";
import type { SceneState } from "../scene.types";

// The short label next to the logo, or null when the screen needs none.
export function sceneLabel(scene: SceneState): Message | null {
  switch (scene.phase) {
    case "loading":
    case "join":
      return null;
    case "choose":
      return { key: "phaseChoose" };
    case "lobby":
      return { key: scene.room.snapshot?.you.isAdmin ? "phaseLobbyHost" : "phaseLobby" };
    case "table":
    case "round-end":
    case "match-end":
      return scene.match ? phaseMessage(scene.match) : null;
  }
}

// What to tell a player who has just lost a seat. Leaving on purpose needs no message.
export function exitNoticeKey(reason: RoomExit | undefined): TranslationKey | null {
  switch (reason) {
    case undefined:
    case "left":
      return null;
    case "kicked":
      return "exitKicked";
    case "expired":
      return "exitExpired";
    case "closed":
      return "exitClosed";
    case "lost":
      return "exitLost";
  }
}
