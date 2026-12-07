import { useState } from "react";
import { ROOM_CAPACITY, type LobbyMetadata } from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { DEFAULT_LOBBY_SEARCH, STATUS_KEYS } from "../choose.constants";
import { usePublicLobbies } from "../hooks/usePublicLobbies";
import { isFull, searchLobbies } from "../lib/lobbySearch";
import { LobbyFilters } from "./LobbyFilters";

type PublicLobbyListProps = {
  isDisabled: boolean;
  onPick: (lobby: LobbyMetadata) => void;
};

// Open public lobbies, searched and sorted as the player asks: one tap joins.
export function PublicLobbyList({ isDisabled, onPick }: PublicLobbyListProps) {
  const { t, language } = useTranslation();
  const { lobbies, status, reload } = usePublicLobbies();
  const [search, setSearch] = useState(DEFAULT_LOBBY_SEARCH);

  const matches = searchLobbies(lobbies, search, language);
  const isReady = status === "ready";

  return (
    <section className="nf-choose__list" aria-busy={status === "loading"}>
      <OutlinedText size="md" as="h2">{t("publicLobbies")}</OutlinedText>
      <LobbyFilters search={search} onChange={setSearch} onRefresh={reload} />
      {isReady && lobbies.length === 0 && <Notice tone="info">{t("noPublicLobbies")}</Notice>}
      {isReady && lobbies.length > 0 && matches.length === 0 && (
        <Notice tone="info">{t("noMatchingLobbies")}</Notice>
      )}
      {status === "failed" && <Notice tone="error">{t("errorGeneric")}</Notice>}
      {matches.map(lobby => (
        <WoodButton
          key={lobby.roomId}
          variant="alt"
          isDisabled={isDisabled || isFull(lobby)}
          onClick={() => onPick(lobby)}
        >
          <bdi>
            {t("lobbyEntry", {
              name: lobby.name,
              count: lobby.playerCount,
              capacity: ROOM_CAPACITY,
              status: t(STATUS_KEYS[lobby.matchStatus]),
            })}
          </bdi>
        </WoodButton>
      ))}
    </section>
  );
}
