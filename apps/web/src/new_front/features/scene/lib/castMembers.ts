import { DEFAULT_AVATAR, type AvatarId, type LobbySnapshot } from "@ft/contracts";
import { ME_KEY } from "../scene.constants";
import type { CastMember, SceneState } from "../scene.types";

function sessionAvatar(scene: SceneState): AvatarId {
  const session = scene.browser.session;
  return session?.kind === "account" ? session.profile.avatarId : DEFAULT_AVATAR;
}

// Before the lobby answers, the viewer is the only character, built from local data.
function soloCast(scene: SceneState): CastMember[] {
  return [{
    key: ME_KEY,
    playerId: null,
    username: scene.username,
    avatarId: sessionAvatar(scene),
    isMe: true,
    isHost: false,
    isConnected: true,
    canKick: false,
  }];
}

function lobbyCast(snapshot: LobbySnapshot, isLobby: boolean): CastMember[] {
  return snapshot.players.map(player => {
    const isMe = player.id === snapshot.you.id;
    return {
      key: isMe ? ME_KEY : player.id,
      playerId: player.id,
      username: player.username,
      avatarId: player.avatarId,
      isMe,
      isHost: player.isAdmin,
      isConnected: player.connected,
      canKick: isLobby && snapshot.you.isAdmin && !isMe,
    };
  });
}

// The characters to draw for the current screen.
export function castMembers(scene: SceneState): CastMember[] {
  const { phase, room } = scene;
  if (phase === "loading" || phase === "join") return [];
  if (phase === "choose" || !room.snapshot) return soloCast(scene);
  return lobbyCast(room.snapshot, phase === "lobby");
}
