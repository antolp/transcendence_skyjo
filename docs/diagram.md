# Live lobby architecture

```mermaid
flowchart TD
    UI["React App"] -->|HTTP requests| API["Express routes"]
    UI <-->|Socket.IO events| RT["Lobby socket handlers"]
    API -->|Resolve guest| Auth["GuestAuth"]
    RT -->|Resolve guest| Auth
    API -->|Membership and match actions| Service["LobbyService"]
    RT -->|Presence and game commands| Service
    Service -->|Owns| Lobby["Lobby instances"]
    Lobby -->|Owns current match| Match["SkyjoMatch"]
    Service -->|Lifecycle notices| RT
    Match -->|Viewer-specific snapshot| RT
```

The server holds the live lobbies and matches in memory, its persistent guest signing key identifies returning browsers. 
The Prisma schema and migrations are historical references (and serve no purpose FOR NOWs).



# new deck and lobby option stuff 
```mermaid
flowchart TD
    A["LobbyOptions.tsx"] -->|Save| B["LobbyService"]
    B --> C["Lobby.options"]
    C -->|Copy when starting match| D["SkyjoMatch"]
    D --> E["deal()"]
    E --> F["makeDeck(deckCounts)"]
    F --> G["Shuffle and distribute cards"]
```