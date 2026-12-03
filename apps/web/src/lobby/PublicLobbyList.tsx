import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ROOM_CAPACITY, type LobbyMetadata } from "@ft/contracts";
import { useLanguage } from "../context/LanguageContext";
import { searchLobbies, type LobbySearch } from "./publicLobbySearch";

const PAGE_SIZE = 5;

type Props = {
  rooms: LobbyMetadata[];
  loading: boolean;
  error: string;
  onRefresh(): void;
};

export function PublicLobbyList({ rooms, loading, error, onRefresh }: Props) {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState<LobbySearch>({ name: "", status: "all", spaceOnly: false, sort: "newest" });
  const [page, setPage] = useState(1);
  const matches = searchLobbies(rooms, search, language);
  const lastPage = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const currentPage = Math.min(page, lastPage);
  const start = (currentPage - 1) * PAGE_SIZE;

  // A refresh can remove the last page while someone is viewing it.
  useEffect(() => {
    if (page > lastPage) setPage(lastPage);
  }, [page, lastPage]);

  function changeSearch(changes: Partial<LobbySearch>) {
    setSearch(previous => ({ ...previous, ...changes }));
    setPage(1);
  }

  return <section aria-labelledby="public-lobbies-title">
    <h2 id="public-lobbies-title">{t("publicLobbies")}</h2>
    <div className="my-3 flex flex-wrap items-end gap-3">
      <label className="grid gap-1">{t("searchLobbyName")}
        <input type="search" value={search.name} onChange={event => changeSearch({ name: event.target.value })} />
      </label>
      <label className="grid gap-1">{t("matchStatus")}
        <select value={search.status} onChange={event => changeSearch({ status: event.target.value as LobbySearch["status"] })}>
          <option value="all">{t("allStatuses")}</option>
          <option value="waiting">{t("waiting")}</option>
          <option value="playing">{t("playing")}</option>
          <option value="finished">{t("finished")}</option>
        </select>
      </label>
      <label>
        <input type="checkbox" checked={search.spaceOnly} onChange={event => changeSearch({ spaceOnly: event.target.checked })} />
        {" "}{t("spaceInLobby")}
      </label>
      <label className="grid gap-1">{t("sortBy")}
        <select value={search.sort} onChange={event => changeSearch({ sort: event.target.value as LobbySearch["sort"] })}>
          <option value="newest">{t("newestFirst")}</option>
          <option value="name">{t("nameOrder")}</option>
          <option value="players">{t("mostPlayers")}</option>
        </select>
      </label>
    </div>
    <button type="button" onClick={onRefresh} disabled={loading}>{loading ? t("refreshingLobbies") : t("refreshPublicLobbies")}</button>
    {error && <p role="alert" className="error">{error}</p>}
    {matches.length > 0 ? <>
      <p role="status">{t("lobbyResults")} {matches.length}</p>
      <ul className="room-list">{matches.slice(start, start + PAGE_SIZE).map(room => <li key={room.code}>
        <Link to={`/lobby/${room.code}`}><bdi>{room.name}</bdi></Link>
        <span><bdi dir="ltr">{room.playerCount}/{ROOM_CAPACITY}</bdi> {t("players")} · {t(room.matchStatus)}</span>
      </li>)}</ul>
    </> : !loading && !error && <p role="status">{rooms.length ? t("noMatchingLobbies") : t("noPublicLobbies")}</p>}
    {lastPage > 1 && <nav aria-label={t("lobbyPages")} className="flex flex-wrap items-center gap-3">
      <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>{t("previousPage")}</button>
      <span aria-live="polite" aria-atomic="true">{t("page")} <bdi dir="ltr">{currentPage} / {lastPage}</bdi></span>
      <button type="button" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>{t("nextPage")}</button>
    </nav>}
  </section>;
}
