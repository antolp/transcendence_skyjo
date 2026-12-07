import { ROOM_CAPACITY, type LobbyMetadata } from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { SquareButton } from "../../../shared/components/SquareButton";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { usePublicLobbies } from "../hooks/usePublicLobbies";

type PublicLobbyListProps = {
  isDisabled: boolean;
  onPick: (lobby: LobbyMetadata) => void;
};

// Open public lobbies: one tap joins.
export function PublicLobbyList({ isDisabled, onPick }: PublicLobbyListProps) {
  const { t } = useTranslation();
  const { lobbies, status, reload } = usePublicLobbies();

  const isEmpty = status === "ready" && lobbies.length === 0;

  return (
    <section className="nf-choose__list" aria-busy={status === "loading"}>
      <div className="nf-choose__actions">
        <OutlinedText size="md" as="h2">{t("publicLobbies")}</OutlinedText>
        <SquareButton icon="refresh" label={t("refreshLobbies")} variant="alt" onClick={reload} />
      </div>
      {isEmpty && <Notice tone="info">{t("noPublicLobbies")}</Notice>}
      {status === "failed" && <Notice tone="error">{t("errorGeneric")}</Notice>}
      {lobbies.map(lobby => (
        <WoodButton
          key={lobby.roomId}
          variant="alt"
          isDisabled={isDisabled || lobby.playerCount >= ROOM_CAPACITY}
          onClick={() => onPick(lobby)}
        >
          <bdi>
            {t("lobbyEntry", {
              name: lobby.name,
              count: lobby.playerCount,
              capacity: ROOM_CAPACITY,
            })}
          </bdi>
        </WoodButton>
      ))}
    </section>
  );
}
