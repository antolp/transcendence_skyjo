import { ROOM_CAPACITY, type LobbyMetadata } from "@ft/contracts";
import type { LobbySearch, LobbySort } from "../choose.types";

type Compare = (first: LobbyMetadata, second: LobbyMetadata) => number;

function compareBy(sort: LobbySort, language: string): Compare {
  switch (sort) {
    case "newest":
      // Creation dates are ISO strings: their alphabetical order is their time order.
      return (first, second) => second.createdAt.localeCompare(first.createdAt);
    case "name": {
      const collator = new Intl.Collator(language, { sensitivity: "base", numeric: true });
      return (first, second) => collator.compare(first.name, second.name);
    }
    case "players":
      return (first, second) => second.playerCount - first.playerCount;
  }
}

export function isFull(lobby: LobbyMetadata): boolean {
  return lobby.playerCount >= ROOM_CAPACITY;
}

// The lobbies that match the search, in the asked order. The invitation code settles ties,
// so the list never reshuffles between two refreshes.
export function searchLobbies(
  lobbies: readonly LobbyMetadata[],
  search: LobbySearch,
  language: string,
): LobbyMetadata[] {
  const query = search.name.trim().toLocaleLowerCase(language);
  const matches = lobbies.filter(lobby =>
    lobby.name.toLocaleLowerCase(language).includes(query)
    && (search.status === "all" || lobby.matchStatus === search.status)
    && !(search.hidesFull && isFull(lobby)),
  );
  const compare = compareBy(search.sort, language);
  return matches.sort(
    (first, second) => compare(first, second) || first.code.localeCompare(second.code, "en"),
  );
}
