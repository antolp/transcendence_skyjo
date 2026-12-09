import { useState } from "react";
import { ROOM_CAPACITY, type LobbyMetadata } from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { SquareButton } from "../../../shared/components/SquareButton";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { DEFAULT_LOBBY_SEARCH, STATUS_KEYS } from "../choose.constants";
import type { LobbySearch } from "../choose.types";
import { usePublicLobbies } from "../hooks/usePublicLobbies";
import { isFull, searchLobbies } from "../lib/lobbySearch";
import { LobbyFilters } from "./LobbyFilters";

const PAGE_SIZE = 5;

type PublicLobbyListProps = {
  isDisabled: boolean;
  onPick: (lobby: LobbyMetadata) => void;
};

// Open public lobbies, searched and sorted as the player asks: one tap joins.
export function PublicLobbyList({ isDisabled, onPick }: PublicLobbyListProps) {
  const { t, language } = useTranslation();
  const { lobbies, status, reload } = usePublicLobbies();
  const [search, setSearch] = useState(DEFAULT_LOBBY_SEARCH);
  const [page, setPage] = useState(1);

  const matches = searchLobbies(lobbies, search, language);
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  // Refreshing can remove the page being viewed.
  if (page > pageCount) setPage(pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const isReady = status === "ready";

  function changeSearch(nextSearch: LobbySearch) {
    setSearch(nextSearch);
    setPage(1);
  }

  return (
    <section className="nf-choose__list" aria-busy={status === "loading"}>
      <OutlinedText size="md" as="h2">{t("publicLobbies")}</OutlinedText>
      <LobbyFilters search={search} onChange={changeSearch} onRefresh={reload} />
      {isReady && lobbies.length === 0 && <Notice tone="info">{t("noPublicLobbies")}</Notice>}
      {isReady && lobbies.length > 0 && matches.length === 0 && (
        <Notice tone="info">{t("noMatchingLobbies")}</Notice>
      )}
      {status === "failed" && <Notice tone="error">{t("errorGeneric")}</Notice>}
      {matches.slice(start, start + PAGE_SIZE).map(lobby => (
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
      {pageCount > 1 && (
        <nav className="nf-choose__actions" aria-label={t("publicLobbies")}>
          <SquareButton
            icon="previous"
            label={t("previousPage")}
            variant="alt"
            isDisabled={page === 1}
            onClick={() => setPage(page - 1)}
          />
          <span role="status">
            <OutlinedText>{t("pageOf", { page, total: pageCount })}</OutlinedText>
          </span>
          <SquareButton
            icon="next"
            label={t("nextPage")}
            variant="alt"
            isDisabled={page === pageCount}
            onClick={() => setPage(page + 1)}
          />
        </nav>
      )}
    </section>
  );
}
