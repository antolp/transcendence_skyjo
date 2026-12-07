import { ChoosePanel } from "../../choose";
import { JoinPanel } from "../../join";
import { LobbyBar } from "../../lobby";
import { WinnerPanel } from "../../match-end";
import { RoundEndPanel } from "../../round-end";
import { CenterPiles, TableView } from "../../table";
import { exitNoticeKey } from "../lib/sceneMessages";
import type { SceneState } from "../scene.types";
import { LoadingNotice } from "./LoadingNotice";

type PhaseViewProps = {
  scene: SceneState;
};

// The controls of the current screen. Characters and logo are drawn by the scene itself.
export function PhaseView({ scene }: PhaseViewProps) {
  const { phase, browser, room, match } = scene;
  const session = browser.session;

  switch (phase) {
    case "loading":
      return (
        <LoadingNotice hasFailed={browser.error !== ""} onRetry={() => void browser.refresh()} />
      );
    case "join":
      return session && (
        <JoinPanel
          session={session}
          guestName={scene.username}
          onGuestName={scene.setGuestName}
          onPlay={scene.openLobbyMenu}
          onSessionChange={browser.changed}
        />
      );
    case "choose":
      return session && (
        <ChoosePanel
          session={session}
          username={scene.username}
          noticeKey={exitNoticeKey(room.lastExit?.reason)}
          onEntered={browser.changed}
          onHome={scene.openWelcome}
        />
      );
    case "lobby":
      return <LobbyBar />;
    case "table":
      return match && <TableView match={match}><CenterPiles match={match} /></TableView>;
    case "round-end":
      return match && <TableView match={match}><RoundEndPanel match={match} /></TableView>;
    case "match-end":
      return match && (
        <TableView match={match}>
          <WinnerPanel match={match} onBack={scene.dismissMatch} />
        </TableView>
      );
  }
}
