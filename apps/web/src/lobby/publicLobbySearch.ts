import { ROOM_CAPACITY, type LobbyMetadata } from "@ft/contracts";

export type LobbySearch = {
  name: string;
  status: "all" | LobbyMetadata["matchStatus"];
  spaceOnly: boolean;
  sort: "newest" | "name" | "players";
};

export function searchLobbies(rooms: readonly LobbyMetadata[], search: LobbySearch, language: string) {
  const query = search.name.trim().toLocaleLowerCase(language);
  const matches = rooms.filter(room =>
    room.name.toLocaleLowerCase(language).includes(query)
    && (search.status === "all" || room.matchStatus === search.status)
    && (!search.spaceOnly || room.playerCount < ROOM_CAPACITY)
  );

  const byName = new Intl.Collator(language, { sensitivity: "base" });
  function compare(a: LobbyMetadata, b: LobbyMetadata) {
    if (search.sort === "name") return byName.compare(a.name, b.name);
    if (search.sort === "players") return b.playerCount - a.playerCount;
    return b.createdAt.localeCompare(a.createdAt);
  }
  return matches.sort((a, b) => compare(a, b) || a.code.localeCompare(b.code, "en"));
}
