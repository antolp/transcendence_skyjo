# Live lobby architecture

```mermaid
flowchart TD
    UI["React App"] -->|HTTPS via proxy| API["Express routes"]
    UI <-->|Socket.IO events| RT["Lobby socket handlers"]
    API -->|Resolve identity| Auth["Accounts and GuestAuth"]
    RT -->|Authenticate handshake| Auth
    Auth -->|Accounts and sessions| DB["PostgreSQL / Prisma"]
    API -->|Membership and match actions| Service["LobbyService"]
    RT -->|Presence and game commands| Service
    Service -->|Owns| Lobby["Lobby instances"]
    Lobby -->|Owns current match| Match["SkyjoMatch"]
    Service -->|Lifecycle notices| RT
    Match -->|Viewer-specific snapshot| RT
```

LobbyService indexes a guest or account principal to a membership UUID. Presence uses the set of connected sockets on that membership. The Skyjo engine receives the membership UUID and public profile.

One account can have multiple expiring database sessions. Logging out closes the sockets for that session. The last socket to leave starts the membership grace period. A server restart clears live lobbies and matches.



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