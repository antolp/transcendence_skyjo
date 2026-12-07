import type { RoomExit } from "../../../server";
import type { Translate } from "../../../shared/hooks/useTranslation";
import type { TranslationKey } from "../../../shared/i18n/translations";
import { phaseMessage, type Message } from "../../table";
import type { SceneState } from "../scene.types";

// The short label of the screen, in the top corner: every screen has one.
export function sceneLabel(scene: SceneState): Message | null {
  switch (scene.phase) {
    case "loading":
    case "join":
      return { key: "phaseJoin" };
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

// Who is playing, for the corner of the screen: a guest, or the name of the account.
// Null while loading, and inside a lobby where the characters already say it.
export function sceneIdentity(scene: SceneState, t: Translate): string | null {
  const session = scene.browser.session;
  if (!session || scene.isInRoom) return null;
  return session.kind === "guest" ? t("guestTag") : session.profile.username;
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
