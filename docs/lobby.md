```mermaid
flowchart TD
    subgraph Frontend["Frontend — apps/web/src/lobby/"]
        A["Click Create lobby"] --> B["onSubmit={create}<br/>Home.tsx:61"]
        B --> C["create(event)<br/>Home.tsx:32"]
        C --> D["createLobby(body, token)<br/>api.ts:38"]
        D --> E["request('lobbies', ...)<br/>api.ts:12"]
        E --> F["fetch('/api/lobbies', init)<br/>api.ts:24"]
    end

    F --> G["HTTP POST /api/lobbies"]
    G --> H["Vite proxy — vite.config.ts"]

    subgraph Backend["Backend — apps/server/src/"]
        I["app.use('/api/lobbies', rooms)<br/>app.ts:65"]
        J["rooms.post('/', ...)<br/>app.ts:41"]
        K["lobby.create(principal, input)<br/>app.ts:42"]
        L["LobbyService.create(principal, input)<br/>lobby/service.ts:119"]
        M["Lobby created and stored"]

        I --> J --> K --> L --> M
    end

    H --> I
    M --> N["HTTP 201 Created + JSON"]

    subgraph Response["Frontend — Response handling"]
        O["request() returns lobby admission"]
        P["createLobby() returns credentials"]
        Q["create(event) resumes"]
        R["await guest.changed()"]
        S["navigate('/lobby/code')"]

        O --> P --> Q --> R --> S
    end

    N --> O

    style G fill:#2563eb,color:#fff
    style N fill:#2563eb,color:#fff
    style L fill:#15803d,color:#fff
```
