# ft_transcendence – Jojo's Sky

*This project has been created as part of the 42 curriculum by anle-pag, thantoni, assabich, hmimouni, and yansquer.*

## Description

### Project Name

**ft_transcendence: Jojo's Sky**

### Brief Description

Jojo's Sky is a web-based multiplayer card game inspired by the original Skyjo game. It aims to recreate the original gaming experience in an online environment.

The application supports 2–8 players, with both guest and registered player profiles. Players can create lobbies, invite others, and compete in real-time matches.

The backend uses Express and Socket.IO to manage lobbies and matches in memory, while PostgreSQL and Prisma handle persistent account and session data.

### Key Features

- Multiplayer online game.
- Guest and registered player support.
- Real-time multiplayer gameplay using Socket.IO.
- Lobby creation and invitation codes.
- Account registration, login, and session management.
- Customizable player avatars.
- Advanced lobby search functionality.
- AI opponent.
- Spectator mode.
- Multiple language support: English, French, and Arabic.
- Right-to-left (RTL) support for Arabic.
- Interactive gameplay with sound effects and animations.

## Getting Started

### First-Time Setup

```bash
cp .env.example .env
```

Edit `.env` and set `POSTGRES_PASSWORD`.

```bash
docker compose up --build -d
```

Open [https://localhost:8080](https://localhost:8080).

To shut down the application:

```bash
docker compose down
```

### Play a Game

1. Create a lobby and share its invitation code. Guests enter a username when joining. Tabs in the same browser profile share an identity.
2. The lobby creator is the administrator and can click **Start match** once at least two players are connected.
3. Each player reveals any two of their own cards. The server selects the first turn.
4. On your turn, choose a pile, then click an occupied slot in your grid to swap. If drawing from the deck, you can instead discard the card and reveal a hidden slot. Matching columns disappear automatically.
5. After the finisher and the other players' last turns, inspect the scores and click **Next round** if the match is not over. Play until there is a winner. The administrator can start another match after the previous one finishes.

### Host-Side Development (Vite)

The Vite development server is localhost-only.

Set `POSTGRES_PASSWORD` in `.env`. The same password must also be used in `DATABASE_URL`.

Install dependencies and start the development environment:

```bash
npm ci
npm run db:setup
npm run dev
```

The `db:up` script also starts PostgreSQL. See `docker-compose.dev.yml` for details.

### Test Public Lobby Search

With the host-side development server running, start the demo from the repository root in a second terminal:

```bash
NODE_EXTRA_CA_CERTS=.skyjo/tls/cert.pem node apps/server/scripts/demo-lobbies.mjs
```

### Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the frontend and backend |
| `npm run build` | Build contracts, generated Prisma client, server, and frontend |
| `npm run typecheck` | Type-check server and frontend |
| `npm run db:up` | Start PostgreSQL and wait for its health check |
| `npm run db:generate` | Generate the TypeScript Prisma client |
| `npm run db:migrate` | Apply committed migrations |

### Prisma Studio and Migrations

To explore the database using Prisma Studio:

```bash
npm exec -w @ft/server -- prisma studio
```

When changing the Prisma schema, create a migration and commit it:

```bash
npm exec -w @ft/server -- prisma migrate dev --name <name>
```

**Warning:** Do not run `docker compose down -v` unless you intend to delete the entire database.

## Project Structure

```text
apps/web/                 React frontend and HTTP lobby client
apps/server/src/app.ts    Express API endpoints and error handling
apps/server/src/auth/     Account credentials and session management
apps/server/src/lobby/    Lobby membership and game socket transport
apps/server/src/game/     Authoritative in-memory Skyjo engine
apps/server/prisma/       Prisma schema and migrations
packages/contracts/       Shared TypeScript types and Zod request schemas
doc/                      Rules and other documentation
```

## Accounts and Avatars

Use **Register** or **Log in** above any lobby screen. Signing in leaves your guest seat and returns you to your account's lobby if you already have one. **Log out** returns this browser to guest play.

Guests use the panda (default) avatar. Registered accounts also start with the panda avatar and can choose from any of the seven images under **Change avatar**.

The selected avatar is saved to the account and appears beside the player's name in the lobby and at the game table.

## Socket.IO Architecture

- The browser connects to `/socket.io` on the same origin as the page.
- Nginx forwards HTTP polling and WebSocket upgrades to `server:3001`.
- Vite provides the equivalent proxy for development and only builds static files for production.

The server authenticates the socket using the guest token or account cookie, then checks the membership ID when joining the lobby.

Registration and kicks broadcast a revision notice. The browser then fetches the lobby roster through the authenticated HTTP API.

After reconnecting, the browser joins again and fetches the current roster and the viewer-specific match snapshot. Commands carry the expected revision. Successful commands broadcast individualized snapshots, never raw private state.

`ALLOWED_ORIGINS` in `.env` lists the browser origins allowed to change state over HTTP and connect over Socket.IO.

Use the exact scheme, hostname, and port of the frontend.

## Technical Stack

The application uses a full-stack architecture based on:

- **Frontend:** React, TypeScript, Vite, CSS, Socket.IO Client.
- **Backend:** Node.js, Express, TypeScript, Socket.IO, Zod.
- **Database:** PostgreSQL and Prisma ORM.
- **Development and deployment:** Docker, Docker Compose, and Nginx.
- **Version control and collaboration:** Git, GitHub, Notion, and Discord.

## Database Architecture

The application uses PostgreSQL as its persistent relational database, managed through Prisma ORM.

The architecture separates persistent account information from temporary multiplayer game state.

### Persistent Data

PostgreSQL stores:

- **Accounts:** Registered player information and authentication credentials.
- **Sessions:** Persistent authentication session information.
- **Profiles:** Player-related account information and avatar preferences, stored in the account data model.
- **Match history:** Completed matches and individual player results, including scores, rankings, and XP earned.

### In-Memory Data

The backend manages temporary game information in memory:

- **Lobbies:** Active rooms, membership, and invitation information.
- **Matches:** Active game sessions and their progression.
- **Game State:** Cards, player turns, scores, and other gameplay information.

This separation allows account and session information to persist independently of active game sessions.

### Entity Relationship Diagram (ERD)

The following diagram represents the relationships between the database models defined in the Prisma schema.

```mermaid
erDiagram
    Account ||--o{ AccountSession : has
    Account ||--o{ MatchPlayerResult : participates
    MatchResult ||--o{ MatchPlayerResult : contains
    Room ||--o{ Player : contains

    Account {
        UUID id PK
        String email UK
        String username UK
        String passwordHash
        AvatarId avatarId
        Int xp
    }

    AccountSession {
        String tokenHash PK
        UUID accountId FK
        DateTime expiresAt
    }

    MatchResult {
        UUID id PK
        DateTime finishedAt
    }

    MatchPlayerResult {
        UUID id PK
        UUID matchId FK
        UUID accountId FK
        Int score
        Int rank
        Int xpAwarded
    }

    Room {
        String id PK
        String code UK
        String name
        RoomVisibility visibility
    }

    Player {
        String id PK
        String roomId FK
        String username
        String usernameKey
        String tokenHash UK
    }
```

**Architecture note:** PostgreSQL stores registered accounts, account sessions, and match history. Active lobbies and live game states are managed in memory by the server's `LobbyService`. The `Room` and `Player` models are historical and retained for compatibility with existing installations.

## Features

### Authentication and User Management

- Account registration and login.
- Guest player support.
- Secure password handling.
- Session management.
- Player profiles.
- Avatar selection and customization.

### Lobby Management

- Lobby creation and invitation codes.
- Player joining and leaving.
- Lobby administration.
- Player management and kicking.
- Advanced lobby search.
- Real-time player presence.

### Gameplay

- Online Skyjo implementation.
- Support for 2–8 players.
- Real-time game synchronization.
- Card drawing and discarding.
- Card revealing and swapping.
- Automatic removal of matching columns.
- Turn and round management.
- Match progression and scoring.
- AI opponent.
- Spectator mode.

### User Experience

- Custom-designed user interface.
- Interactive card movements and animations.
- Sound effects.
- Customizable player avatars.
- Multiple languages (English, French, and Arabic).
- Right-to-left interface support for Arabic.
- Dedicated informational and legal pages.

## Modules

### Web

- Frontend and backend frameworks (2)
- Real-time features (2)
- ORM database (1)
- Custom-made design system (1)
- Advanced search functionality (1)

### Accessibility and Internationalization

- Multiple language support (1)
- Right-to-left (RTL) language support (1)

### User Management

- Standard user management and authentication (2)

### Artificial Intelligence

- AI opponent (2)

### Gaming and User Experience

- Web-based game (2)
- Remote players (2)
- Multiplayer game (2)
- Game customization options (1)
- Spectator mode (1)

**Total: 21 points**

## Team Information

### Team Roles

- **Technical Lead:** anle-pag
- **Product Owner:** thantoni
- **Project Manager:** assabich
- **Developers:** hmimouni, thantoni, anle-pag, assabich, yansquer

### Project Management

The project was managed through regular team meetings and continuous online communication.

- **Meetings:** One or two meetings or calls per week to discuss progress, technical decisions, difficulties, and upcoming tasks.
- **Discord:** A dedicated Discord server was used for daily communication, with separate channels for different project areas, including Frontend, Backend, Assets, Notes, Edge Cases, Resources, Links, Bugs, and To-Do.
- **Notion:** Meeting notes, discussions, documentation, and useful resources were centralized in a shared Notion workspace.
- **GitHub:** A shared GitHub repository, created by anle-pag, was used to manage and centralize the project's code, files, and visual assets.

This organization helped the team coordinate development, share information, and track the project's progress.

### Individual Contributions

Each team member contributed to the design, development, and implementation of Jojo's Sky, taking responsibility for different aspects of the project.

#### anle-pag – Technical Lead

Led the backend development and architecture, including server-side logic, database design and implementation, ORM integration, and Docker/containerization infrastructure. Also contributed to the documentation.

#### thantoni – Product Owner

Designed the visual and interactive gaming experience, including player avatars, sound effects, gameplay animations, and card movements.

#### assabich – Project Manager

Designed and implemented the website's header, footer, and language selector. Created and translated informational and legal pages, including the Privacy Policy, About the Game, and Terms and Conditions. Contributed to interface translations, including buttons and UI text, and wrote the project README documentation.

#### hmimouni – Developer

Designed and implemented the advanced search functionality and contributed to the creation and design of visual assets used throughout the application.

## Resources

### Technical Documentation

- [ft_transcendence Subject](https://cdn.intra.42.fr/pdf/pdf/...)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vite.dev/guide/)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Game Inspiration and Rules

- [Magilano – Official Skyjo Game](https://magilano.com/en/products/skyjo)
- [Jeux Stratégie – Skyjo Rules](http://jeuxstrategieter.free.fr/Skyjo_complet.php)
- [Skyjoo](https://skyjoo.fr/)

### AI Use

AI tools were used as development assistance throughout the project in the following areas:

- Proofreading and translating some texts of the pages.
- Assisting with the design of certain visual assets.
- Generating repetitive code structures.
- Providing explanations and troubleshooting assistance.
