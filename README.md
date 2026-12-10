*This project has been created as part of the 42 curriculum by anle-pag, thantoni, assabich, hmimouni, yansquer.*

## Description

Jojo's Sky is a multiplayer online card game inspired by Skyjo. Two to eight players compete in live matches, trying to finish with the lowest cumulative score. Players can join as guests or register an account, host public or private lobbies, practice against bots, and watch matches already in progress.

## Instructions

### Run with Docker

Use Docker Engine with Docker Compose v2 and the latest stable Google Chrome. From the repository root, copy the environment template.

```bash
cp .env.example .env
```

Set `POSTGRES_PASSWORD` in `.env` to a URL-safe value. Reuse the database password when starting an existing deployment. Start the application with one command.

```bash
docker compose up --build -d
```

Open [https://localhost:8080/](https://localhost:8080/) after the services become healthy. Port `8080` is the default and can be changed through `WEB_PORT`. The default certificate is self-signed for localhost. To supply a certificate trusted by your browser, set `WEB_TLS_MOUNT` to the absolute directory containing `cert.pem` and `key.pem`.

Run `docker compose ps` to check the services and `docker compose down` to stop them. The evaluated frontend is at `/`. The legacy `/oldfront` is available by setting `VITE_ENABLE_OLDFRONT=1` and rebuilding the web image.

#### Play a match

1. On the welcome screen, enter a guest name or use **Register** or **Log in**. Registered players can choose an avatar using the portrait arrows. Use separate browsers or browser profiles for different players.
2. Select **Play**, then **Host Game** or **Join Game**. Share the invitation code with the other players. Private lobbies also require a password.
3. As host, select **Start match** once at least two players are connected. To practice against a bot, select **Options -> Add a bot** first. To spectate, join an ongoing match.
4. Reveal two cards, then draw and swap or discard and reveal on your turn. The match ends after the round in which a player reaches at least 100 points. The lowest total wins. See the [game rules](docs/skyjo-rules.md).

**Settings** contains the language, theme, sound controls, Privacy Policy, and Terms of Service.

#### Play from two computers

Run Docker Compose on the host. Use a hostname reachable from both computers and provide a trusted certificate for that name through `WEB_TLS_MOUNT`. Add the exact HTTPS origin to `ALLOWED_ORIGINS` in `.env`, for example `https://skyjo.example.test:8080`. Open that same origin from both computers and join by invitation code. The default reconnection grace period is 120 seconds.

An easier option is to use [**cloudflared**](https://github.com/cloudflare/cloudflared) (a Cloudflare Tunnel). After installing cloudflared, with the app running on the default port, start the tunnel.
```bash
cloudflared tunnel --url http://localhost:8080 --no-tls-verify
```
Append the generated https://<name>.trycloudflare.com origin to the comma-separated ALLOWED_ORIGINS in .env. Apply the change from the repository root :
```bash
docker compose up -d --force-recreate web server
```
Open the same generated URL on both computers.

#### Development tool

Use Node.js 22.12 or later, npm 10 or later, OpenSSL, and Docker Compose v2. The `.nvmrc` selects Node.js 22. Copy `.env.example` to `.env` if needed. Set the same password in `POSTGRES_PASSWORD` and the local `DATABASE_URL`, then run the following from the repository root.

```bash
npm ci
npm run db:setup
npm run dev
```

Open [https://localhost:5173/](https://localhost:5173/). `db:setup` starts the PostgreSQL service and applies the committed migrations. Use `npm run build` to build the workspaces and `npm run typecheck` to check TypeScript.

To populate the public lobby list with seven sample rooms, run this in another terminal while the development server is running.

```bash
NODE_EXTRA_CA_CERTS=.skyjo/tls/cert.pem node apps/server/scripts/demo-lobbies.mjs
```

## Features

| Feature | What players can do | Contributors |
| --- | --- | --- |
| Accounts and guest play | Register, sign in, play as a guest, or choose from six portraits on an account. | anle-pag, thantoni , hmimouni |
| Beautiful game graphics | Admire breath-taking artworks and sound design, with a cohesive artistic direction . |thantoni , hmimouni |
| Lobbies and invites | Host a public or private lobby, join by code, manage the roster as host, and reconnect to an active seat. | anle-pag |
| Public lobby search | Find a public room by name, match status, or available space. | hmimouni |
| Live matches and spectating | Play with up to eight people, see moves and scores update live, and watch an ongoing match from the lobby. | anle-pag, thantoni |
| Practice and customization | Add a bot, adjust the deck, enable Deck Peek for a match, and choose a visual theme. | yansquer |zz
| Settings and information | Control sound, switch between English, French, and Arabic, and open the game information and legal pages. | thantoni, assabich|

## Modules

| Module |Points | Choice and implementation | Contributors |
| --- | ---: | --- | --- |
| Frontend and backend frameworks| 2 | React organizes the game into reusable screens and controls. Express handles routing, sessions, and the HTTP API. | anle-pag |
| Real-time features| 2 | Socket.IO makes WebSocket substancially easier. | anle-pag |
| Database ORM | 1 | Prisma gives the server typed PostgreSQL queries and versioned migrations for account and session storage. | anle-pag |
| Custom design system | 1 | Shared colors, typography, and icons give 18 reusable components a consistent look across the lobby and game table. | thantoni, hmimouni |
| Advanced search | 1 | Players can narrow public rooms by name, status, and capacity, then sort the results and browse them five at a time. | hmimouni |
| Multiple languages | 1 | The Settings language switcher serves English, French, and Arabic from translation dictionaries used by the game and information pages. | assabich |
| Right-to-left support | 1 | Arabic mirrors menus, controls, and table layout through the shared reading direction. Card grids keep a common slot order for gameplay. | assabich |
| AI opponent| 2 | Bots give players an opponent for practice and choose legal moves by estimating the value of swaps from the information visible to their seat, including Deck Peek when enabled. See the [bot notes](docs/bots.md). | yansquer |
| Web-based game| 2 | The server runs complete Skyjo matches from the first deal through scoring and the winner screen, using the same rules for each player. | anle-pag, thantoni, assabich, yansquer, hmimouni |
| Remote players| 2 | Players on separate computers share a game over HTTPS and Socket.IO, with a fresh view of the match when a player rejoins within the grace period. | anle-pag, thantoni |
| Multiplayer for three or more players| 2 | Each match supports two to eight players. The server validates turns and broadcasts the same public game state to all seats. | anle-pag |
| Game customization | 1 | Hosts can adjust the deck and enable Deck Peek, which shows the next deck card to the active player. Players can choose Green, Ocean, or Autumn, and new lobbies use the standard deck with Deck Peek off. | thantoni, hmimouni |
| Spectator mode | 1 | A visitor can join a running match with a free lobby place and receive a live view of its public board. | anle-pag |
| Support for additional browsers | 1 | The game is compatible with 2 additional browsers (tested on Firefox, Chromium) | anle-pag, assabich |

Total claimed points. Six major modules * 2 points plus eight minor modules * 1 point = 20 points.

## Technical Stack

| Technology | Why it fits the project |
| --- | --- |
| React, TypeScript, Vite, Tailwind CSS, and custom CSS | Shared react components keep the game, settings, and forms consistent. Tailwind handles layout utilities and custom CSS classes define the board, artwork, and animations. Vite supports local development and produces the static build. |
| Express, Socket.IO, and Zod | Express serves the HTTP API, and Socket.IO carries live changes. Shared TypeScript contracts and Zod schemas let clients and the server apply the same input rules (and enforces them). |
| PostgreSQL and Prisma | PostgreSQL enforces account uniqueness and the relation between accounts and sessions. Prisma keeps the database queries and migrations aligned with that schema. |
| Docker Compose and Nginx | Compose starts the web, server, and database services. Nginx serves the frontend over HTTPS and proxies API and Socket.IO requests. The server service runs the Node.js backend, which handles authentication, lobbies, and game logic. |

## Database Schema

| Table | Key fields | Purpose |
| --- | --- | --- |
| `Account` | `id` UUID primary key, `email` and `username` unique `CITEXT`, `passwordHash` text, `avatarId` enum | Stores account details and avatar choice. Passwords are stored as salted scrypt hashes. |
| `AccountSession` | `tokenHash` `CHAR(64)` primary key, `accountId` UUID foreign key, `expiresAt` `TIMESTAMPTZ(3)` | Associates a hashed session token and expiry with an account. |

#### Entity Relationship Diagram (ERD)

Each account can have zero or more login sessions.

```mermaid
erDiagram
    Account ||--o{ AccountSession : has

    Account {
        UUID id PK
    }

    AccountSession {
        String tokenHash PK
        UUID accountId FK
        DateTime expiresAt
    }
```

Active lobbies and matches are held in server memory. See the [Prisma schema](apps/server/prisma/schema.prisma) for the full database model.

An account can have multiple sessions. Deleting an account cascades to its sessions. Active lobbies and matches are held in server memory.

## Project Structure

- `apps/web/src/new_front/` contains the evaluated frontend.
- `apps/server/src/` contains the Express API, account and lobby services, and Skyjo engine.
- `apps/server/prisma/` contains the Prisma schema and migrations.
- `packages/contracts/` contains shared TypeScript contracts and Zod schemas.
- `docs/` contains the game rules and bot notes.

## Team Information

### Team Roles

- **Technical Lead:** anle-pag
- **Product Owner:** thantoni
- **Project Manager:** assabich
- **Developers:** hmimouni, thantoni, anle-pag, assabich, yansquer

<!-- Add a short description of each member’s actual responsibilities, including what the PO, PM, and Tech Lead handled. -->

### Project Management

The project was managed through regular team meetings and continuous online communication.

- **Meetings:** One or two meetings or calls per week to discuss progress, technical decisions, difficulties, and upcoming tasks.
- **Discord:** A dedicated Discord server was used for daily communication, with separate channels for different project areas, including Frontend, Backend, Assets, Notes, Edge Cases, Resources, Links, Bugs, and To-Do.
- **Notion:** Meeting notes, discussions, documentation, and useful resources were centralized in a shared Notion workspace.
- **GitHub:** A shared GitHub repository, created by anle-pag, was used to manage and centralize the project's code, files, and visual assets.

This organization helped the team coordinate development, share information, and track the project's progress.

<!-- Add one concrete example of how the team assigned work, reviewed it, and integrated it. Use your actual workflow. -->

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

#### yansquer – Developer

Designed and implemented the bot's algorithm and designed helpful diagrams.

## Resources

- The official 42 `ft_transcendence` subject, version 21.1, from 42 Intra. <!-- Add your exact subject URL. -->
- [Skyjo by Magilano](https://magilano.com/en/products/skyjo) and the [rules used in this implementation](docs/skyjo-rules.md).
- [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/docs/), [Vite](https://vite.dev/guide/), and [Tailwind CSS](https://tailwindcss.com/docs/installation).
- [Express](https://expressjs.com/), [Socket.IO](https://socket.io/docs/v4/), [Prisma](https://www.prisma.io/docs), and [PostgreSQL](https://www.postgresql.org/docs/).
see [links](docs/links.md).

### AI Use

AI tools were used as development assistance throughout the project in the following areas:

- Proofreading and translating some texts of the pages.
- Assisting with the design of certain visual effects in the UI.
- Generating repetitive code structures.
- Providing explanations and troubleshooting assistance.

AI suggestions were thoroughly reviewed, tested, and corrected when necessary before being incorporated in the project.